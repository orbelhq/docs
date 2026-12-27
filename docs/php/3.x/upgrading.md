# Upgrade guide

## Introduction

This page says what to change in your project when you move it to a newer version, the newest first. A version that is
not listed needs nothing but the update of its package. To know what a patch, a minor or a major version may change, see
[Releases](./releases#versioning-scheme).

## Updating a project

Within 3.x, an update never breaks your code. Work on a branch, then update the core, and Capsule too if your project
has it:

```bash
composer update orbel/framework --with-dependencies
composer update orbel/capsule   # with Capsule only
```

Read the sections of this page between your version and the new one, then run the checks of your project:

```bash
orbel check
```

The files of the skeleton belong to your project, so Composer does not touch them: `Dockerfile`, `compose.yaml`,
`AGENTS.md`, the skills of `.ai/skills` and the workflow of `.github`. Create an empty project beside yours, and copy
what changed in them.

Go through several versions at once if you like: do the sections in order, the oldest first. Every change of every
release, new features included, is in the [changelog](https://github.com/orbelhq/php-framework/blob/3.x/CHANGELOG.md).

## From 3.7 to 3.8

The API runs as before, but `orbel check` refuses more code. Each error names the class and where its code goes:

| What it finds | What to do |
| --- | --- |
| A controller, a job or a class of `Http` that uses a query of its domain, such as `UserSearch`, or a table given by the service | Write a method of the service that answers the model |
| A class that uses the query of another domain | Call the service of that domain |
| A port of `Domain` called by `Http` | Write the use case between them |
| `Tables`, `Database` or `PDO` in a trait, an enum or an interface of `Domain` or `Application` | Move the code to `Infrastructure`, behind a port |
| `$app->service(Tables::class)->of(...)` in a module, `bootstrap/` or `public/` | Move the query to a service or to an adapter that receives `Tables` |
| `new PDO(...)`, or the connection of a library, in a module or `bootstrap/` | Open it in the adapter that uses it |
| A service, a controller, params, a use case or an adapter of a domain in `bootstrap/app.php` | Bind the port in the module of the domain |
| A class of Orbel or of a library in a layer `Domain` | Ask a port for it |

The last one holds without a line in `orbel.pure`: a folder named `Domain` is now [pure](./layers#a-pure-domain) by
itself. The files that may hold a table are listed in [the role of each file](./structure#the-role-of-each-file).

A module may still give the tables to an adapter that needs more than its types say:

```php
return $app->services([
    OrderRepository::class => static fn(Tables $tables): OrderRepository => new SqlOrders($tables, 50),
]);
```

## From 3.6 to 3.7

- Copy the `Dockerfile` of a new project, or its Caddyfile alone if yours has changes. The socket between its two sites
  has no limit of time of its own any more, so a long request leaves those that wait behind it whole. The workers
  [reserved for the replica](./docker#reserving-workers-for-the-replica) are there too.
- A test that expects a `PDOException` from a write hidden in a `select()` of the replica expects a `DatabaseException`.

The workers [follow the main server](./database#when-the-main-server-changes) after a failover, with nothing to change.

## From 3.4 to 3.5

A worker no longer starts when a class behind a route names an interface that no service answers. That route answered
`500` before. Set the service in `bootstrap/app.php` or in the [module](./layers#the-module) of the domain:

```php
$app->services([Mailer::class => SmtpMailer::class]);
```

## From 3.3 to 3.4

3.4 prepares the API for production, and some defaults change:

- A statement of a request stops after [30 seconds](./database#limiting-the-time-of-a-statement): set `DATABASE_TIMEOUT`
  for a longer one. `max_execution_time` of PHP stays above it by 10 seconds or more.
- A migration that waits for a table for more than 5 seconds fails: run `orbel migrate` again.
- `maxBody()` counts for a handler that reads the request itself: raise it where a larger body was read.
- A handler that calls `exit()` answers `500`: return a response instead.
- On MySQL, `select()` and `run()` take one statement, and `runScript()` several.
- A path that starts with `//` answers `404`, and `?page[]=1` answers `400`.
- Under PHP-FPM, run `orbel cache prune` every 5 minutes. A command of yours that calls `deleteExpired()` is no longer
  needed.
- Copy the `Dockerfile` of a new project: its server has [new limits](./docker#going-to-production).

## From 3.2 to 3.3

- The cause of an error is the third argument of `HttpException`. The old call works until 4.0 and reports a
  deprecation:

  ```php
  // Before
  throw new HttpException(503, 'Closed.')->causedBy($error);

  // After
  throw new HttpException(503, 'Closed.', $error);
  ```

- Remove the calls to `Logger::request()`: Orbel gives the ids of the request to any PSR-3 logger.
- A middleware that receives a `Logger` built by the project takes `LoggerInterface` in its constructor instead, with
  `$app->use(Audit::class)`.
- Set a logger or a database in `bootstrap/`, or before the first request of a test. After it, Orbel keeps the one it
  has.
- A `Table` works on SQLite, PostgreSQL and MySQL only.

## From 3.1 to 3.2

The API of the framework does not change. A client may have to:

- `?tags[]=a&tags[]=b` becomes `?tags=a&tags=b`. A form with a file keeps `tags[]`.
- A page beyond 1000000000 answers `400`.
- An email address such as `ada@[127.0.0.1]`, and a number written `+1.5` or `.5` in a query, answer `422`.

In your code, `Params::of(['home' => []])` names the fields of an object, or gives `(object) []`: `[]` is a list.

## From 3.0 to 3.1

The API of the framework does not change, but `orbel check` and some answers are stricter:

- A PHP file has its place in the [folders of the project](./structure): `config/api.php` or `worker.php` moves to
  `src/`, `bootstrap/` or `public/`.
- A middleware that reads the storage or calls a service moves from `bootstrap/` to the folder of its domain.
- A use case of a domain [in layers](./layers) calls no function of the system, such as `getenv()`: it asks a port.
- A method that takes a [`Precondition`](./http#concurrent-changes-with-if-match) compares it, and a write that reads
  `If-None-Match` takes one.
- The line of each request in the [log](./logging#what-orbel-logs-for-you) follows `LOG_LEVEL` and `ACCESS_LOG_LEVEL`,
  no longer `APP_DEBUG`.
- An error is listed once in [`problems`](./responses#naming-a-problem): twice stops the start.
- A body in another charset than UTF-8 answers `415`.
- A problem has an [`instance`](./responses#problem-details): a test that compares the whole document finds it too.

## From 2.x to 3.0

3.0 changes how an application is written, and the classes of 2.x have no alias. So you do not update a 2.x project in
place: you create a 3.x project, then move your domains into it one by one. Your clients see little of it, and your data
stays.

### Before you start

2.x keeps receiving [bug and security fixes](./releases#support-policy), so you may take your time. Prepare three
things:

- Update the project to the last 2.x, and make its tests pass.
- Save a copy of the database, or of `storage/data` if the project keeps its rows in JSON files.
- List what your clients rely on. The JSON keeps its shape, `{"data": ...}` and `{"data": [...], "meta": {...}}`, and
  [some answers change](#what-your-clients-see).

### Step by step

1. Create a 3.x project beside the old one, see [Installation](./installation):

   ```bash
   orbel new shop-3
   ```

2. Fill its `.env` from the old one, with [the new names](#settings).
3. Move the [data](#moving-the-data).
4. Move the domains, starting with those that use no other. For each one, `orbel make resource` writes files to compare
   with, then you carry over your [routes](#routes), your [input](#input), your [responses](#responses) and your
   [use cases](#services-and-tables). With several domains, list them in [the map](./structure#several-domains) of
   `phpstan.neon.dist`.
5. Move the [sessions, the limits and the uploads](#sessions-limits-and-uploads) if the project uses them.
6. Run `orbel check` after each domain. It names what is left behind.
7. Move your tests, and compare the answers of both projects on the same requests before you switch.

### What becomes what

| In 2.x | In 3.x |
| --- | --- |
| Four layers and a façade in each domain | [One flat folder](./structure#the-src-directory), a file per role, or [layers](./layers) for a rich domain |
| `Interface/UserRoutes.php`, `Users::routes()` | `UserRoutes.php`, `UserRoutes::all()` |
| `Interface/UserController.php` | `UserController.php` |
| `Interface/UserResource.php` | `UserResponse.php` |
| The rules of the route, and `Input` | `CreateUserParams.php`, `UpdateUserParams.php`, `ListUsersParams.php` |
| `Application/UserService.php` and the façade | `UserService.php`, which the other domains call |
| `Infrastructure/UserRepository.php` | A [table](./tables) in the service |
| `Domain/User.php` | `User.php` |
| `config/*.php` | [`.env`](./configuration) and [`bootstrap/app.php`](./structure#the-bootstrap-directory) |
| `routes/api.php`, `routes/v1.php` | [`bootstrap/routes.php`](./structure#the-bootstrap-directory) |
| `orbel make:resource`, `orbel migrate:status`, `orbel cache:clear` | `orbel make resource`, `orbel migrate status`, `orbel cache clear` |

### Settings

The files of `config/` are gone. Their values are variables of `.env`, or code in `bootstrap/app.php`:

| In 2.x | In 3.x |
| --- | --- |
| `STORAGE_DRIVER` | Nothing: the storage is always a SQL database |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | `DATABASE_URL`: `sqlite:storage/database.sqlite` or `postgres://user:password@host:5432/name` |
| `DB_SSL_MODE`, `DB_SSL_CA` | The [options](./database#configuration) of `DATABASE_URL` |
| `STORAGE_PATH` | `CACHE_PATH` and `UPLOAD_PATH` |
| `THROTTLE_REQUESTS` | `$app->throttle(requests: 60, seconds: 60)` in `bootstrap/app.php` |

`APP_NAME`, `APP_ENV`, `APP_DEBUG`, `APP_HOSTS`, `SESSION_LIFETIME`, `SESSION_COOKIE`, `TRUSTED_PROXIES`, `LOG_LEVEL`
and `MAX_REQUESTS` keep their names.

### Moving the data

If the project already uses a SQL database, keep it. Copy the files of `database/migrations` to the new project, and
point `DATABASE_URL` to the same database. The table that remembers the applied migrations did not change, so nothing
runs twice:

```bash
orbel migrate   # Nothing to migrate.
```

If it keeps its rows in JSON files, load them once. First write the migration of each table: `orbel make resource`
writes one. Then create the tables with `orbel migrate`, and copy each file of `storage/data` with the `sqlite3`
command, naming the columns of your table:

```bash
sqlite3 storage/database.sqlite "INSERT INTO users (id, email, name)
SELECT key, value ->> 'email', value ->> 'name'
FROM json_each(readfile('../shop/storage/data/users.json'))
WHERE type = 'object'"
```

The rows keep their ids, and the deleted ones are left out. To go to PostgreSQL or MySQL, load the SQLite file first,
then copy it with the tool of your server.

### Routes

A route is a value of a list, not a call on a router. An integer parameter says so, `{id:int}`, and `{id}` is a text:

```php
// 2.x
$router->get('/users/{id}', [UserController::class, 'show'])
    ->summary('Show a user');
$router->post('/users', [UserController::class, 'store'])
    ->summary('Create a user')
    ->rules(['email' => 'required|email|unique:users', 'name' => 'required|string|max:80']);

// 3.x, in the list of UserRoutes::all()
Route::get('/users/{id:int}', [UserController::class, 'show'])->summary('Show a user'),
Route::post('/users', [UserController::class, 'create'])->summary('Create a user'),
```

`->middleware()` becomes [`->use()`](./middleware). `$router->resource()` is gone: `orbel make resource` writes the
domain.

### Input

The rules leave the route for a [class of params](./validation), which the controller receives in place of `Input`:

```php
class CreateUserParams extends Params
{
    #[Email, Max(254)]
    public string $email;

    #[Min(1), Max(80)]
    public string $name;
}
```

Each rule becomes the type of a property or an attribute:

| In 2.x | In 3.x |
| --- | --- |
| `required` | A property without a default value |
| `nullable`, or a field that may be left out | `?string $phone = null` |
| The rules of a `PATCH` | `#[Partial]` on the class |
| `string`, `integer`, `numeric`, `boolean`, `datetime` | `string`, `int`, `float`, `bool`, `DateTimeImmutable` |
| `email`, `url`, `uuid`, `date`, `lowercase` | `#[Email]`, `#[Url]`, `#[Uuid]`, `#[Date]`, `#[Lowercase]` |
| `min:1`, `max:80` | `#[Min(1)]`, `#[Max(80)]` |
| `in:a,b` | A backed enum, or `#[OneOf('a', 'b')]` |
| `array`, `lines.*.quantity` | `#[ListOf(OrderLine::class), Max(50)]` on an `array` |
| `file`, `image` | `UploadedFileInterface`, with `#[Image]` |
| `unique:users` | `#[Unique]` on the field of the [model](./tables#defining-models) |
| `exists:products` | The service reads it, `$products->find($id)`, and names the refusal |

### Responses

A resource becomes a [response](./responses#writing-responses), with a public property per field:

```php
// 2.x
final class UserResource extends Resource
{
    public function toArray(): array
    {
        return ['id' => $this->id, 'email' => $this->email];
    }
}

// 3.x
final class UserResponse extends Response
{
    public int $id;

    public string $email;
}
```

The controller answers it with `UserResponse::of($user)`. A creation answers `201` only through `Created`:

```php
public function create(CreateUserParams $params): Created
{
    return new Created(UserResponse::of($this->service->create($params)));
}
```

`Page` and `Paginated` become `Orbel\Data\PageRequest` and `Orbel\Data\Page`. `Orbel\Http\Json` becomes
`Orbel\Codec\Json` to encode and decode, and `Orbel\Http\JsonResponse` to answer.

`new HttpException(405)` names the methods that the route takes, with `->headers(['Allow' => 'GET'])`.

### Services and tables

The repository is gone. The service opens the [table](./tables#opening-a-table) of its model:

```php
// 2.x
public function __construct(private UserRepository $repository) {}

// 3.x
/** @var Table<User> */
private Table $table;

public function __construct(Tables $tables)
{
    $this->table = $tables->of(User::class);
}
```

`find($id)` answers `404` where `get($id)` did, and `first(['id' => $id])` gives `null`. `change($id, $rule)` applies a
[rule of the model](./tables#business-rules) to the row that it holds, so two requests at once cannot both pass.

### Sessions, limits and uploads

A [session](./sessions) belongs to an account, and each value is read with its type:

```php
// 2.x
$sessions->start(['user_id' => 7]);
$session->get('role');

// 3.x
$sessions->start('7', ['user_id' => 7]);
$session->string('role');
```

The sessions of 2.x are not read, so each client signs in again once. For several servers, keep them
[in the database](./sessions).

A project that bound its own `CacheInterface` for the sessions, or gave a `Counter` to `Sessions`, sets a
[`SessionStore`](./sessions#several-servers) instead.

`$storage->upload($file, 'avatars')` becomes [`$uploads->store($file, 'avatars')`](./uploads). Copy the files of
`storage/uploads`: the paths that you stored keep their form, `uploads/avatars/<name>`.

> [!WARNING]
> `$uploads->locate()` and `$uploads->delete()` take only the names that 3.x writes, of 32 characters. 2.x wrote 16, so
> `locate()` gives `null` for an older file. Give these files longer names, on the disk and in the database, or read them
> with code of your own.

### Tests

`orbel check` runs the tests without `phpunit.xml`, so its `<env>` lines no longer apply. Set the variables of the tests
in the `TestCase` of your project:

```php
#[Override]
protected function settings(): array
{
    return ['MAIL_URL' => 'null://'] + parent::settings();
}
```

Each test starts with the tables that the migrations just created, in
memory with SQLite. On PostgreSQL or MySQL, the tests use a [database of their own](./testing), whose name ends with
`_test`.

### What your clients see

- A creation answers `201` through `Created` only, and a taken value answers `422` with its field instead of `409`.
- A write that receives `If-Match` and does not check it answers [`412`](./http#concurrent-changes-with-if-match).
- `RateLimit-Limit`, `RateLimit-Remaining` and `RateLimit-Reset` become
  [`RateLimit-Policy` and `RateLimit`](./rate-limiting#the-responses). `Retry-After` does not change.
- A `PATCH` sent as `application/merge-patch+json` is sent as `application/json`.
- Each client signs in again once.

## Getting ready for 4.0

4.0 is not released. The code that it will refuse already has its replacement in 3.x, so changing it now makes that
upgrade shorter:

- Give the cause of an `HttpException` to its constructor, not to `causedBy()`.
- Write `$app->services([...])` and `$app->service(...)` in place of `$app->container`.
- Name in the constructor of a class the services that it uses, never `Container` nor `Application`.
