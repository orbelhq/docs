# Upgrade guide

## Introduction

This page says what a project changes to move from 3.x to 4.0. The tables, the migrations, the routes and the JSON that
your clients read stay the same: what changes is how the models are stored, and how Orbel finds the domains.

To come from an older version, follow its [upgrade guide](/php/3.x/upgrading) first.

## Before you start

- Update to the last 3.x version, and make `orbel check` pass without a deprecation.
- Work on a branch, and save the database before you deploy.
- Write a domain to compare with, in a new project of 4.0, with `orbel make resource`.

## From 3.x to 4.0

1. [Update the packages](#the-packages).
2. Delete `bootstrap/routes.php`, and [move what it held](#the-routes-file).
3. In each domain in layers, change the [module](#the-modules).
4. In each domain, change the [model](#the-models), then the [service](#the-services).
5. Change the [services of the container](#the-container) and the [errors of HTTP](#the-errors-of-http), if you use them.
6. On PostgreSQL, install [two extensions](#postgresql).
7. Copy the [files of the project](#the-files-of-the-project).
8. Run `orbel check`: it names what is left.

### The packages

Require `orbel/framework` `^4.0` and `orbel/doctrine` `^1.0` in `composer.json`, and `orbel/capsule` `^4.0` if you use it,
then update them together:

```bash
composer update --with-all-dependencies
```

`orbel/doctrine` stores the models with Doctrine ORM. It needs no configuration.

### The routes file

Orbel [finds the domains](./routing#where-the-routes-are) of `src/`. `bootstrap/routes.php` is no longer read: delete it.
What it held beside the domains goes to `bootstrap/app.php`, with the number of versions when there is more than one:

::: code-group

```php [3.x, bootstrap/routes.php]
return static fn(Application $app): Application => $app
    ->version(1, UserRoutes::all())
    ->version(2, UserV2Routes::all())
    ->deprecate(1, '2027-01-01');
```

```php [4.0, bootstrap/app.php]
return static fn(Application $app): Application => $app
    ->versions(2)
    ->deprecate(1, '2027-01-01');
```

:::

The routes of a domain are at the root of its folder: `src/Users/UserRoutes.php`, and `src/Users/UserV2Routes.php` for what
version 2 changes. A domain that changes nothing answers version 2 as version 1.

### The modules

The module of a domain in layers gives its routes, instead of serving them:

::: code-group

```php [3.x]
public static function register(Application $app): Application
{
    return $app->services([OrderRepository::class => SqlOrderRepository::class]);
}
```

```php [4.0]
/**
 * @return list<Route|Group>
 */
public static function routes(Application $app): array
{
    $app->services([OrderRepository::class => SqlOrderRepository::class]);

    return OrderRoutes::all();
}
```

:::

### The models

A model has the attributes of Doctrine, and its fields change. A rule changes them, where it gave the ones to change:

::: code-group

```php [3.x]
#[Model]
final readonly class User
{
    public int $id;

    #[Unique]
    public string $email;

    public bool $active;

    /**
     * @return array{active: bool}
     */
    public function deactivated(): array
    {
        return $this->active
            ? ['active' => false]
            : throw new RefusedException('The user is already deactivated.');
    }
}
```

```php [4.0]
#[Model]
#[Entity]
final class User
{
    #[Id, GeneratedValue, Column]
    public private(set) int $id;

    #[Column]
    public private(set) string $email;

    #[Column]
    public private(set) bool $active = true;

    public function deactivate(): void
    {
        if (!$this->active) {
            throw new RefusedException('The user is already deactivated.');
        }

        $this->active = false;
    }
}
```

:::

- A field that the table sets by `DEFAULT` has its value in the class, as `$active` above.
- An id that the domain gives, such as a UUID, has no `GeneratedValue`.
- `Model::make(User::class, [...])` is gone: a test makes a `new User()`.

### The services

The service asks for `Orbel\Doctrine\Entities`, no longer for `Tables`:

::: code-group

```php [3.x]
/** @var Table<User> */
private Table $table;

public function __construct(Tables $tables)
{
    $this->table = $tables->of(User::class);
}

public function deactivate(int $id): User
{
    return $this->table->change($id, static fn(User $user): array => $user->deactivated());
}
```

```php [4.0]
public function __construct(private Entities $entities) {}

public function deactivate(int $id): User
{
    return $this->entities->transaction(static function (EntityManagerInterface $store) use ($id): User {
        $user = self::held($store, $id, null);
        $user->deactivate();

        return $user;
    });
}
```

:::

`held` reads the row with `LockMode::PESSIMISTIC_WRITE`, answers `404` with `unknown`, and runs the check of `If-Match`.
Copy both from [Writing](./tables#writing) and [Opening the storage](./tables#opening-the-storage), or from a service that
`orbel make resource` writes. Each call has its replacement:

| 3.x, `$table` | 4.0, `$entities` |
| --- | --- |
| `paginate($page, $params)` | `page(User::class, $page, $params)` |
| `find($id)` | `store()->find(User::class, $id) ?? throw new NotFoundException('...')` |
| `first(['email' => $email])` | `store()->getRepository(User::class)->findOneBy(['email' => $email], ['id' => 'ASC'])` |
| `findMany($ids)` | `store()->getRepository(User::class)->findBy(['id' => $ids])`, a list, no longer by id |
| `create($values)` | In `transaction()`: `$store->persist($user)`, the user made by `fill(new User(), $values)` |
| `update($id, $values, $check)` | In `transaction()`: `fill(self::held($store, $id, $check), $values)` |
| `change($id, $rule, $check)` | In `transaction()`: read the row with `held`, then call the method of the model |
| `delete($id, $check)` | In `transaction()`: `$store->remove(self::held($store, $id, $check))` |
| `$tables->replica()->of(User::class)` | `replica()` |

> [!WARNING]
> `#[Unique]` is gone. Keep the `UNIQUE` constraint of the table: alone, it answers `409`. To keep the `422` with the name
> of the field, the service [looks for the value](./tables#unique-values) first.

A transaction that adds a row to a parent, such as a line to an order, and changes that parent, holds the parent first. See
[Related models](./tables#related-models).

### The container

`$app->container` is private. [`services`](./configuration#choosing-a-service) sets a service, and `service` gives one:

::: code-group

```php [3.x]
$app->container->instance(LoggerInterface::class, new JsonLogger());
$app->container->factory(
    PaymentGateway::class,
    static fn(Container $container): PaymentGateway => new HttpPayments($container->make(Env::class)->get('PAYMENTS_URL')),
);
$app->container->make(UserService::class);
```

```php [4.0]
$app->services([
    LoggerInterface::class => new JsonLogger(),
    PaymentGateway::class => static fn(Env $env): PaymentGateway => new HttpPayments($env->get('PAYMENTS_URL')),
]);
$app->service(UserService::class);
```

:::

- A class that asks for the `Container` or the `Application` in its constructor or in an action names the services that it
  uses instead. A worker does not start otherwise, and says which class. Under PHP-FPM and in a test, the route answers
  `500`.
- A function that builds a service names those that it uses by their type: `Container` is internal.
- `services` refuses to replace a service in use: set a `Counter` before `throttle`, and a logger before the first request.

### The errors of HTTP

An `HttpException` never changes: its methods give a copy, to throw or to keep.

::: code-group

```php [3.x]
throw new HttpException(503, 'The bank does not answer.')
    ->headers(['Retry-After' => '30'])
    ->extensions(['provider' => 'bank'])
    ->causedBy($error);
```

```php [4.0]
throw new HttpException(503, 'The bank does not answer.', $error)
    ->withHeaders(['Retry-After' => '30'])
    ->withExtensions(['provider' => 'bank']);
```

:::

- Two calls of one method add up: the second no longer drops what the first gave.
- A class that extends `HttpException` becomes an error of its domain, which [`problems`](./responses#naming-a-problem)
  answers.
- `RequestId` and `RequestLog` are in `Orbel\Log`, no longer in `Orbel\Http`: change the `use`.
- Remove each call to `Logger::request()`: Orbel gives the ids of the request to any logger.

### PostgreSQL

- Install the extensions `pgsql` and `sockets` of PHP, in place of `pdo_pgsql`. In a `Dockerfile` of 3.x, change them in the
  line of `install-php-extensions`. Keep `pdo_pgsql` only for a connection that the project opens itself,
  `new Database(new PDO('pgsql:...'))`.
- A `bytea` column gives a string: remove the `stream_get_contents()` around it.
- A value of a statement is a text, a number, a boolean, `null` or a `Stringable`: an array is refused.
- A statement whose values are named leaves each `?` as it is, the operator of `jsonb`. `COPY` is refused.
- An error is still a `PDOException`, with the same state in `errorInfo`. The name of the state is no longer in its message.

### The files of the project

Composer does not change the files that belong to your project. Copy these from a new project of 4.0, and keep what you
added to yours:

- `AGENTS.md` and `.ai/skills/`, then run `orbel ai install`: those of 3.x describe `Tables` and `bootstrap/routes.php`.
- `.github/workflows/ci.yml`: the one of 3.x expects `pdo_pgsql` in the image, and writes `bootstrap/routes.php`.

### The answers that change

- A text too long for its column, or a number out of its range, answers `409` for any statement of the project.
- With SQLite, an integer given to a statement is a number. It no longer equals a text that the database computes: give a
  string there.

The [notes of the repository](https://github.com/orbelhq/php-framework/blob/4.x/UPGRADE.md) hold the same changes, with a few
rare ones.
