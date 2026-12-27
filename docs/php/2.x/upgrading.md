# Upgrade guide

## Introduction

This page says what to change in your project when you move it to a newer version, the newest first. A version that is
not listed needs nothing but the update of its package. To know what a patch, a minor or a major version may change, see
[Releases](./releases#versioning-scheme).

To move a 2.x project to 3.x, follow [the upgrade guide of 3.x](/php/3.x/upgrading#from-2-x-to-3-0).

## Updating a project

Work on a branch, and update the packages together. Capsule 1.3 works with both 1.x and 2.x:

```bash
composer require orbel/framework:^2.0 --with-all-dependencies
composer require --dev orbel/capsule:^1.3
```

Read the sections of this page between your version and the new one, the oldest first, then run the checks:

```bash
orbel check
```

Every change of every release, new features included, is in the
[changelog](https://github.com/orbelhq/php-framework/blob/2.x/CHANGELOG.md).

## From 2.1 to 2.2

The files `routes/v{n}.php` and those of `routes/v{n}/` are still loaded, under the same paths. What may need a change:

### The routes of a domain

`routes/api.php` is now a file of routes too, loaded after the others: if your project has a file of that name, move it
first. `make:resource` and `make:api` write the routes of a new domain in its `Interface` layer, and list it there.

To move a domain that you have, give its façade a `routes()` function that holds the function of `routes/v1/users.php`,
delete that file, and list the domain:

```php
// routes/api.php
$v1 = [
    Users::routes(...),
];

return static function (Router $router) use ($v1): void {
    $router->version(1, ...$v1);
};
```

### The layers of every domain

`orbel check` now holds the [layers](./structure#modules) of every domain, listed in `phpstan.neon.dist` or not. Each
error names the class and where its code goes:

- SQL, PDO and a repository go in `Infrastructure`. A controller gives the file of `$input->file()` to its service, and
  `Storage::upload()` is called in `Infrastructure`.
- A request, a response, a middleware, a resource and the router stay in `Interface`. The façade uses the router too, to
  give its routes.
- The façade calls its service and gives its routes, never the repository.
- A route calls a controller, never a service or a repository in a closure.
- Without a list of modules, each namespace right under `App\` is a module that uses no other one: list those that do.

It also sees every name that the code writes, such as `new Invoice()` or `catch (Invoice)`.

### Rules, paths and seeds

- A rule that is unknown or has wrong arguments, such as `min:abc` or `string:80`, stops the start with a message that
  shows how to write it. A number is written in digits, `min:0.5`, not `min:.5`.
- A path is matched as it is written: declare `/files/{name}(json|xml)` as two routes.
- `orbel db:seed` leaves a table that holds rows as it is: empty it to seed it again.
- `make:resource Product` is refused while `tests/Feature/ProductsTest.php` exists: rename that test first.

## From 2.0 to 2.1

2.1 closes many small holes, so its list is long. These are the changes that most projects meet:

- **Debug**: `APP_DEBUG=true` counts only when `APP_ENV` is `local`, `development` or `testing`. List in `APP_HOSTS`
  each name or address other than localhost that you call the API by, such as `192.168.1.20,api.test`.
- **`.env`**: put quotes around a value that holds a space then a `#`. Write each boolean as `true` or `false`, and each
  integer in digits: any other value stops the start.
- **Paths**: a relative path, such as `STORAGE_PATH=storage` or `DB_DATABASE=database.sqlite`, starts at the folder of
  the project, no longer at the folder the server runs in.
- **Proxy**: list the proxy that ends the TLS of your API in `TRUSTED_PROXIES`, for the scheme of a request to be read.
- **Bodies**: a route that takes a JSON body of more than 128 KiB needs `->maxBody(1_048_576)`, and a body nests 32
  arrays and objects at most.
- **JSON storage**: a table whose file nears 8 MiB moves to a database, with a migration and `STORAGE_DRIVER=database`.
  A write beyond answers `507`.
- **Errors**: `new HttpException($status)` takes 400 to 599 only. A failed migration throws a `DatabaseException`, no
  longer a `PDOException`.
- **Null filters**: `$this->first(['reset_token' => $token])` with a null `$token` finds the first row without a value.
  Refuse `null` before such a lookup.
- **Log**: the text of an unexpected error starts with `Request failed:`, and its place moves from `at` to
  `exception.at`. The id of a request is `request_id`.
- **Routes folder**: a PHP file in `routes/v{n}/` is now a file of routes. Move out of it the parts that
  `routes/v1.php` requires itself.
- **PHP**: Composer requires a 64-bit build with `ext-mbstring`.

If you write your own console commands, stores, locks or resources, read the
[full list](https://github.com/orbelhq/php-framework/blob/2.x/UPGRADE.md#from-20-to-21) too.

## From 1.x to 2.0

2.0 renames a part of the public API, and gives each domain a façade and layers. The project stays the same one: change it in
place, section after section. `orbel check` names most of what is left. The JSON that your clients read, the data and
the migrations do not change.

### Before you start

- Update the project to the last 1.x, and make its tests pass.
- Work on a branch, and save a copy of the database, or of `storage/data`.

Then update the packages as in [Updating a project](#updating-a-project).

### Renamed arguments

A call without argument names keeps working. A call that names them, or that reads these properties, changes:

| In 1.x | In 2.0 |
| --- | --- |
| `Json::ok(data: ...)`, `Json::created(data: ...)` | `body:` |
| `Output::json(data: ...)`, `Output::result(data: ...)` | `value:` |
| `Validator::validate(data: ...)` | `input:` |
| `Sessions::start(data: ...)` | `values:` |
| `$session->data` | `$session->values` |
| `$paginated->items` | `$paginated->records` |
| `$paginated->total` | `$paginated->pages->total` |

### Models

A [model](./repositories#defining-models) declares its fields as public properties, marked `#[Model]`, without a
constructor:

```php
// 1.x
final readonly class User
{
    public function __construct(public int $id, public string $email, public ?string $site = null) {}
}

// 2.0
#[Model]
final readonly class User
{
    public int $id;

    public string $email;

    public ?string $site;
}
```

A field that allows null may be missing from a row and is then null. Any other missing field is an error, and default
values are gone. In your code, `new User(...)` becomes `Model::make(User::class, ['id' => 1, ...])`.

### Rows of the database

`select()`, `first()`, `find()`, `all()` and `paginate()` of `Database` take no class. They give rows, and you build the
model where you need it:

```php
// 1.x
$user = $db->find('users', 1, User::class);

// 2.0
$row = $db->find('users', 1);
$user = $row === null ? null : Model::make(User::class, $row);
```

### Pages

`Paginated` takes its records and a `Pages`, which holds the total and the page:

```php
// 1.x
return new Paginated($users, $total, $page);

// 2.0
return new Paginated($users, new Pages($page, $total));
```

### Middleware and errors

The options move from the constructor to chained calls:

```php
// 1.x
new Cors(['https://app.example.com'], 3600, true);
new Throttle($counter, requests: 120, seconds: 60);
throw new HttpException(401, 'Sign in.', headers: ['WWW-Authenticate' => 'Bearer'], previous: $error);

// 2.0
new Cors(['https://app.example.com'], true)->withMaxAge(3600);
new Throttle($counter)->allowing(120, 60);
throw new HttpException(401, 'Sign in.')->headers(['WWW-Authenticate' => 'Bearer'])->causedBy($error);
```

`new HttpException(404, 'No such user.')` does not change.

### The layers of a domain

From 2.1, each domain of `src` has a façade at its root and [four layers](./structure#modules):

| File of 1.x | Its place from 2.1 |
| --- | --- |
| The controller and the resource | `Interface/` |
| The service | `Application/` |
| The model | `Domain/` |
| The repository | `Infrastructure/` |

Move one domain at a time, change its namespaces, and list it under `parameters.orbel.modules` of `phpstan.neon.dist`.
Run `orbel make:resource` in an empty project to see a domain in this shape.

### The checks

The keys `legacy` and `legacyModules` of `phpstan.neon.dist` are gone. Bring each function that they listed to the
limits, then delete both keys.

### An application built by hand

A project that calls `Application::create()` has nothing to change here. If yours builds the application itself, write
`new Application($container, $debug)` and set the deprecated versions on `$app->versions`. `WorkerRunner` no longer
takes a number of requests: set `MAX_REQUESTS` in `.env`.
