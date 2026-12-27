# Directory structure

## Introduction

A new Orbel project gives you a structure organised by business domain. `src/` holds your domains and nothing else, and
starts empty. Each domain is one flat folder, and every file in it is named after its role, so you, your team and AI
agents always know where a piece of code goes.

## The root directory

| Path | What it holds |
| --- | --- |
| `bootstrap/` | What [every domain shares](#the-bootstrap-directory), and the list of the domains |
| `src/` | Your domains, in the `App\` namespace, one folder each |
| `database/migrations/` | The tables, one `.sql` file per change |
| `database/seeds/` | [Fake rows](./database#seeding) to load in development, a numbered file per table |
| `tests/Feature/`, `tests/Unit/` | The tests that call the API without a server, one file per domain, and those of the rules of a domain |
| `.env` | The [configuration](./configuration) of your machine |
| `public/index.php` | The HTTP entry point |
| `orbel` | The command line of the project |
| `storage/` | The SQLite database, the cache and the uploads |
| `Dockerfile`, `compose.yaml`, `.devcontainer/` | The [Docker](./docker) image and environment |
| `phpstan.neon.dist` | The [modules](#several-domains) of your code, each with those it may use |
| `AGENTS.md`, `.ai/skills/`, `.mcp.json` | Instructions and tools for [AI coding agents](./ai-agents) |

There is no `config/` folder. What changes from one server to another is in `.env`, and what does not is code. `orbel check`
refuses a PHP file out of `bootstrap/`, `database/`, `public/`, `src/` and `tests/`.

## The `bootstrap` directory

The `bootstrap` directory holds the plumbing of the API, in the `Bootstrap\` namespace. `app.php` says what every domain
shares, as typed code:

```php
use Orbel\Foundation\Application;

return static fn(Application $app): Application => $app
    ->throttle(requests: 60, seconds: 60);
```

`routes.php` lists the domains of each version, one line per version:

```php
use App\Users\UserRoutes;
use Orbel\Foundation\Application;

return static fn(Application $app): Application => $app
    ->version(1, UserRoutes::all());
```

| Path | Holds |
| --- | --- |
| `bootstrap/app.php` | The [middleware](./middleware), the [limit](./rate-limiting) of each client, the answers to [your own errors](./responses#naming-a-problem), the [checks](./responses#health) of `GET /ready` |
| `bootstrap/routes.php` | The domains of each [version](./routing#the-routes-file) |
| `bootstrap/Middleware/` | The middleware of your project, when it has some |

## The `src` directory

The `src` directory holds one folder per business domain, such as `src/Users`. A folder is plural, and its files are
named after the singular model:

```text
src/Users/
├── UserRoutes.php          the list of its endpoints
├── UserController.php      what answers each endpoint
├── CreateUserParams.php    what a client sends to create a user
├── UpdateUserParams.php    what a client sends to change one
├── ListUsersParams.php     how a list is filtered and sorted
├── UserResponse.php        the JSON of a user, the public contract
├── UserService.php         the use cases, on the table of the users
└── User.php                the model: what is stored, and its business rules
```

`orbel make resource` and `orbel make api` write these files. A domain may add a class of its own beside them, such as
an enum, a query, a [command](./command-line#writing-commands) or the client of another API, `src/Orders/Payments.php`.

### The role of each file

A request goes down one path: the routes name the controller, the controller calls the service, and the service reads and
writes the model. HTTP stays in the controller and SQL stays in the service, so a business rule can be read, tested and
called without either.

`orbel check` holds each file to its role, and names the class that leaves it:

| File | Holds | Never uses |
| --- | --- | --- |
| `UserRoutes` | The list of its endpoints | The storage |
| `UserController` | What answers each endpoint | The storage, the routes |
| `CreateUserParams`, `UpdateUserParams`, `ListUsersParams` | The input, with its rules | HTTP, the storage, any other role |
| `UserResponse` | The public JSON | HTTP, the storage, the params, the service |
| `UserService` | The use cases | HTTP, the response |
| `User` | What is stored, and its business rules | HTTP, the storage, any other role |
| `UserJobs` | The jobs of the domain, if it has some: they call the service | HTTP, the storage |

Only the service, and a class of queries that it calls, such as `UserSearch`, hold a table. No other file holds one,
even one that the service gives: it asks the service for the model. `bootstrap/` and `public/` hold none either.

The same names run through the whole project:

| Element | Name | Example |
| --- | --- | --- |
| Folder | Plural, PascalCase | `src/Users/` |
| Model | Singular | `User` |
| Service, controller, response, routes | Model + role | `UserService`, `UserController` |
| Params | Verb + model | `CreateUserParams`, `ListUsersParams` |
| Table | Plural, snake_case | `users`, `order_lines` |
| Route | Plural, kebab-case | `/v1/users/{id:int}`, `/v1/order-lines` |
| JSON field | snake_case | `created_at` |

### When a domain grows

Start flat. When the rules of a domain weigh more than its storage, it may hold four folders instead, `Domain`,
`Application`, `Infrastructure` and `Http`: see [Domains in layers](./layers). Both forms live side by side in one project.

## Several domains

A domain talks to another one through its service, with its params and its model, never through its table. The service of
the orders asks for `UserService` in its constructor, and the container builds it, with no provider to write:

```php
final readonly class OrderService
{
    /** @var Table<Order> */
    private Table $table;

    public function __construct(Tables $tables, private UserService $users)
    {
        $this->table = $tables->of(Order::class);
    }
}
```

`phpstan.neon.dist` lists the domains of the project, each with those it may use:

```yaml
parameters:
    orbel:
        modules:
            App\Users: []
            App\Orders: [App\Users]
```

`orbel check` refuses the use of a domain that this map does not allow, and a map whose domains depend on each other in a
cycle. List every domain there once the project has several.

## Worker mode

In production, FrankenPHP keeps the application in memory and serves many requests with it. The application is
built once per worker, so your code should never keep the data of a request in a static property or a global
variable. Everything a request needs reaches your controller through its arguments.

### Servers

The API runs on other servers too:

| Server | What to know |
| --- | --- |
| FrankenPHP, worker mode | The default, in the `Dockerfile` of the project. A worker [prunes the cache](./cache#deleting-the-expired-entries) by itself |
| PHP-FPM | The API starts for each request. Run `orbel cache prune` from cron |
| A server that hands over PSR-7 requests, such as RoadRunner | Its worker calls `WorkerRunner::serve` |
| Swoole with coroutines | Not supported: the requests that it runs together would share a connection to the database |

With RoadRunner, install its PHP client, which needs the `sockets` extension of PHP:

```bash
composer require spiral/roadrunner-http
```

The worker, `bootstrap/worker.php`, gives `serve` two functions, one that waits for a request and one
that sends the response:

```php
use Nyholm\Psr7\Factory\Psr17Factory;
use Orbel\Foundation\Application;
use Orbel\Foundation\WorkerRunner;
use Spiral\RoadRunner\Http\PSR7Worker;
use Spiral\RoadRunner\Worker;

require dirname(__DIR__) . '/vendor/autoload.php';

$factory = new Psr17Factory();
$psr7 = new PSR7Worker(Worker::create(), $factory, $factory, $factory);

new WorkerRunner(Application::open(dirname(__DIR__)))->serve($psr7->waitRequest(...), $psr7->respond(...));
```

RoadRunner starts it from `.rr.yaml`, and restarts a worker after `max_jobs` requests; `MAX_REQUESTS` does not apply:

```yaml
version: "3"
server:
  command: "php bootstrap/worker.php"
http:
  address: 0.0.0.0:8080
  pool:
    num_workers: 4
    max_jobs: 1000
```
