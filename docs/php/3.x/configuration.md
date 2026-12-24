# Configuration

## Introduction

Everything that changes from one machine to another, such as the address of the database, is a setting of the
environment. On your machine, the settings live in the `.env` file. What does not change, such as the versions of the
API and its middleware, is code: it is declared in [`bootstrap/`](./structure#the-bootstrap-directory). There is no `config/`
folder.

## Environment configuration

When a project is created, `.env.example` is copied to `.env`. Each line sets one value:

```dotenv
APP_NAME="Orbel API"
APP_ENV=local
APP_DEBUG=true
```

A variable of the process environment, such as one set by your hosting, wins over the line of the file. With Docker, the containers read `.env` when they start: run `orbel up` again after
a change.

> [!WARNING]
> Never commit your `.env` file. It holds the secrets of one machine, and every machine has its own.

Orbel reads the following keys:

| Key | What it sets | Default |
| --- | --- | --- |
| `APP_NAME`, `APP_VERSION` | The title and the version of the [OpenAPI](./openapi) document | `Orbel API`, `1.0.0` |
| `APP_ENV`, `APP_DEBUG` | [Debug mode](#debug-mode) | `production`, `false` |
| `APP_HOSTS` | The [hosts](./http#host-and-production) that the API answers, separated by commas | any host; only `localhost` in debug |
| `DATABASE_URL` | The address of the [database](./database) | `sqlite:storage/database.sqlite` |
| `DATABASE_READ_URL` | The address of a [replica](./database#reading-a-replica) that your code may read | None |
| `DATABASE_TIMEOUT` | How long a [statement of a request](./database#limiting-the-time-of-a-statement) may run, in seconds, `0` for no limit | `30` |
| `CACHE_PATH` | The folder of the [cache](./cache), which holds the sessions too | `storage/cache` |
| `UPLOAD_PATH` | The folder of the [files](./uploads) that clients send | `storage/uploads` |
| `IDEMPOTENCY_LIFETIME` | How long the answer of an [idempotent route](./idempotency) is kept, in seconds | `86400` |
| `SESSION_LIFETIME` | How long a [session](./sessions) lasts, in seconds | `7200` |
| `SESSION_COOKIE` | [Sessions](./sessions#cookies-for-browsers) kept in a cookie too, for a browser | `false` |
| `TRUSTED_PROXIES` | The proxies trusted for the client address and the scheme, see [Rate limiting](./rate-limiting#behind-a-proxy) | none |
| `LOG_LEVEL` | The lowest level written to the [log](./logging) | `info` |
| `LOG_FORMAT` | `text`, or [`json`](./logging#writing-json) for a tool that collects the logs | `text` |
| `ACCESS_LOG_LEVEL` | The level of the [line of each request](./logging#what-orbel-logs-for-you) in the log | `debug` |
| `MAX_REQUESTS` | The number of requests after which a FrankenPHP worker restarts, `0` for never | `0` |

The [Docker](./docker) environment also reads `PHP_VERSION`, the version of its image, and `APP_PORT`, the port of the
API on your machine. The settings of its server are in [Going to production](./docker#going-to-production).

### Comments, quotes and types

A `#` after a space starts a comment. Put quotes around a value that holds one:

```dotenv
APP_ENV=local # my computer
MAIL_PASSWORD="a # b"
```

A boolean is `true` or `false`; `1`, `yes`, `on`, `0`, `no` and `off` work too. An integer is written with digits only.
A value that is neither, such as `APP_DEBUG=flase` or `SESSION_LIFETIME=2h`, stops the start with the name of the key.
An empty boolean, integer or path takes its default; an empty text stays empty. A relative path starts at the folder of the project.

## Reading a setting

Your code may have settings of its own, such as the address of a mail server. Add the key to `.env` and to
`.env.example`, then ask for `Orbel\Config\Env` in a constructor:

```php
use Orbel\Config\Env;

final readonly class Mailer
{
    private string $sender;

    public function __construct(Env $env)
    {
        $this->sender = $env->get('MAIL_SENDER', 'api@example.com');
    }
}
```

| Method | Gives |
| --- | --- |
| `get($name, $default)` | The text |
| `bool($name, $default)` | A boolean |
| `int($name, $default)` | An integer |
| `path($name, $default)` | The absolute path of a file or a folder; a relative one starts at the project |

## Choosing a service

The container gives each constructor what its types name, and builds a class by itself. An interface has no code to
build: say in [`bootstrap/app.php`](./structure#the-bootstrap-directory), or in the [module](./layers#the-module) of a
domain in layers, which class answers it.

```php
return static fn(Application $app): Application => $app->services([
    SessionStore::class => DatabaseSessions::class,
    LoggerInterface::class => new JsonLogger(),
    PaymentGateway::class => static fn(Env $env): PaymentGateway => new HttpPayments($env->get('PAYMENTS_URL')),
]);
```

| Value | When |
| --- | --- |
| A class | The container can build it from the types of its constructor |
| A function | It needs a setting. The function receives the services that its parameters name, and runs once, at the first use |
| An object | It is ready, such as the double of a [test](./testing) |

Set a service before anything uses it: `services` refuses to replace one in use, whose old object would stay in the
others. So a `Counter` goes before `throttle`.

A class never asks the container for a service: its constructor names it. A [command](./command-line) and a test, which
start from the application, read one with `$app->service(UserService::class)`.

> [!NOTE]
> Before 3.5, the same was written with `$app->container`, which is deprecated: 4.0 makes it internal.

## Debug mode

`APP_DEBUG` decides how much an unexpected error tells the client. With debug on, the response holds
the message of the error, whose trace is in the [log](./logging), and the `/docs` page is served.

Debug only works when `APP_ENV` is `local`, `development` or `testing`. An API put online with any other value, such
as `production` or `staging`, never shows its errors, even if `APP_DEBUG=true` was left in its `.env` file.

In debug, the API answers `localhost` and the hosts of `APP_HOSTS` only. To call it from your phone or from another
container, add the name or the address that they use to `APP_HOSTS`.

> [!WARNING]
> Turn debug on only on your own machine, never on a server that other people reach.
