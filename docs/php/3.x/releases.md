# Releases and upgrades

## Versioning scheme

Orbel follows Semantic Versioning. The core (`orbel/framework`), the skeleton (`orbel/php`) and Capsule
(`orbel/capsule`) are released separately; a new 3.x project requires `orbel/framework` ^3.7.

| Change | Example | What it holds |
| --- | --- | --- |
| Patch | `3.0.1` | Bug and security fixes only |
| Minor | `3.1.0` | New features, never a break |
| Major | `4.0.0` | Breaking changes, once a year |

A feature is deprecated in a minor version, with an `E_USER_DEPRECATED` notice, and removed in the next major
version. Until then, it keeps working.

## Support policy

| Version | PHP | Bug fixes until | Security fixes until |
| --- | --- | --- | --- |
| 3.x | 8.4 or later | 2028-06-23 | 2028-12-23 |
| 2.x | 8.4 or later | 2028-06-21 | 2028-12-21 |
| 1.x | 8.4 or later | 2028-06-20 | 2028-12-20 |

The 0.x versions are no longer supported.

## Upgrading from 3.3

3.4 prepares the API for production. No signature breaks, and some defaults change:

- A statement of a request stops after [30 seconds](./database#limiting-the-time-of-a-statement): set `DATABASE_TIMEOUT` for
  a longer one. `max_execution_time` of PHP stays above it by 10 seconds or more.
- A migration that waits for a table for more than 5 seconds fails: run `orbel migrate` again.
- `maxBody` counts for a handler that reads the request itself.
- A handler that calls `exit()` answers `500`: return a response instead.
- On MySQL, `select()` and `run()` take one statement.
- A path that starts with `//` answers `404`, and `?page[]=1` answers `400`.
- Under PHP-FPM, run `orbel cache prune` every 5 minutes. A command of yours that calls `deleteExpired()` is no longer needed.
- Copy the `Dockerfile` of a new project: its server has [new limits](./docker#going-to-production).

## Upgrading from 3.4

Nothing to change, but for a route that never worked: a worker no longer starts when a class behind a route names an
interface that [no service answers](./configuration#choosing-a-service). That route answered `500`.

Write `$app->services([...])` and `$app->service(...)` in place of `$app->container`, which 4.0 makes internal.

## Upgrading from 3.6

Copy the `Dockerfile` of a new project, or its Caddyfile alone if yours has changes: the socket between its two sites now
has no limit of time of its own, so a long request leaves those that wait behind it whole. The workers
[reserved for the replica](./docker#reserving-workers-for-the-replica) are there too. `composer update` does not change
this file, which belongs to your project.

The rest needs nothing: the workers [follow the main server](./database#when-the-main-server-changes) after a failover.

## Upgrading from 3.0

3.1 changes nothing in the classes that you use, but `orbel check` and some answers are stricter:

- A PHP file has its place in the [folders of the project](./structure): `config/api.php` or `worker.php` moves to `src/`,
  `bootstrap/` or `public/`.
- A middleware that reads the storage or calls a service moves from `bootstrap/` to the folder of its domain.
- A use case of a domain [in layers](./layers) calls no function of the system, such as `getenv()`: it asks a port.
- A method that takes a [`Precondition`](./http#concurrent-changes-with-if-match) compares it, and a write that reads
  `If-None-Match` takes one.
- The line of each request in the [log](./logging#what-orbel-logs-for-you) follows `LOG_LEVEL` and `ACCESS_LOG_LEVEL`, no
  longer `APP_DEBUG`.
- An error is listed once in [`problems`](./responses#naming-a-problem).
- A body in another charset than UTF-8 answers `415`.
- A problem has an [`instance`](./responses#problem-details): a test that compares the whole document finds it too.

## Upgrading from 2.x

3.0 changes how an application is written, and the classes of 2.x have no alias. Start a new project from the skeleton of
3.0, then move your domains into it one by one: `orbel make resource` writes a domain to compare with, and `orbel check`
names what is left behind.

The JSON that your clients read keeps its shape, `{"data": ...}` and `{"data": [...], "meta": {...}}`, but two statuses
change: a creation answers `201` only through `Created`, and a taken value answers `422` with its field instead of `409`.

| In 2.x | In 3.x |
| --- | --- |
| Four layers and a façade in each domain | [One flat folder](./structure#the-src-directory), a file per role, or [layers](./layers) for a rich domain |
| `$router->get(...)` in a function, `->rules([...])` | [`Route::get(...)`](./routing), a value of a list |
| `{id}` is an integer | `{id:int}` is an integer, `{id}` a text |
| Rules in a string, `'required\|email\|max:254'`, and `Input` | A [class of params](./validation), `#[Email, Max(254)]` |
| `UserResource` with `toArray()` | [`UserResponse`](./responses#writing-responses), a property per field |
| `UserRepository` | A [table](./tables) in the service, `$tables->of(User::class)` |
| `$router->resource(...)` in one line | `orbel make resource`, which writes the domain |
| JSON files, `STORAGE_DRIVER`, `DB_*` | [SQLite by default](./database), `DATABASE_URL` |
| `config/`, `routes/v1.php` | [`.env`](./configuration), [`bootstrap/app.php` and `bootstrap/routes.php`](./structure#the-bootstrap-directory) |
| An `If-Match` that a write ignored | [`412`](./http#concurrent-changes-with-if-match), unless the controller checks it |
| `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` | [`RateLimit-Policy` and `RateLimit`](./rate-limiting#the-responses) |
| `$session->get('role')` | [`$session->string('role')`](./sessions#reading-the-session); a session names its account |
| Capsule in every new project, with Redis | A `Dockerfile` in the project; [Capsule](./docker#adding-a-database-server) adds PostgreSQL or MySQL |
| `orbel make:resource`, `orbel migrate:status` | `orbel make resource`, `orbel migrate status` |

The rows of the JSON files are not copied: write a migration for each table, then load the rows that you keep.

The [upgrade guide](https://github.com/orbelhq/php-framework/blob/3.x/UPGRADE.md) shows each change with the code before
and after. Every change of every release is listed in the
[changelog](https://github.com/orbelhq/php-framework/blob/3.x/CHANGELOG.md).
