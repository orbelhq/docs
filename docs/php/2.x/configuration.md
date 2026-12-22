# Configuration

## Introduction

Orbel reads its configuration from two places. The values that change from one machine to another, such as the
database password, live in the `.env` file. The files of the `config` directory turn those values into the
settings of your application, with a default for each one.

## Environment configuration

When a project is created, Orbel copies `.env.example` to `.env`. Each line sets one value:

```dotenv
APP_NAME="Orbel API"
APP_ENV=local
APP_DEBUG=false
```

> [!WARNING]
> Never commit your `.env` file. It holds the secrets of one machine, and every machine has its own.

Orbel and its features read the following keys:

| Key | Used by | Default |
| --- | --- | --- |
| `APP_NAME`, `APP_ENV`, `APP_DEBUG` | `config/app.php` | `Orbel API`, `production`, `false` |
| `APP_HOSTS` | The [hosts](./http#host-and-production) that the API answers, separated by commas | any host; only `localhost` in debug |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | [Database](./database) | `sqlite` |
| `DB_SSL_MODE`, `DB_SSL_CA` | The encrypted [connection](./database) to PostgreSQL or MySQL | none |
| `SESSION_LIFETIME` | [Sessions](./sessions), in seconds | `7200` |
| `SESSION_COOKIE` | [Sessions](./sessions) kept in a cookie too, for a browser | `false` |
| `THROTTLE_REQUESTS` | The [rate limit](./rate-limiting) of each client, in requests a minute | `60` |
| `TRUSTED_PROXIES` | The proxies trusted for the client address and the scheme, see [Rate limiting](./rate-limiting) | none |
| `STORAGE_DRIVER`, `STORAGE_PATH` | Where [repositories](./repositories) keep their rows (`json` or `database`), and the data and cache folder | `json`, `storage` |
| `LOG_LEVEL` | [Logging](./logging): the lowest level written | `debug` |
| `MAX_REQUESTS` | The number of requests after which a worker restarts, `0` for never | `0` |
| `PHP_VERSION`, `APP_PORT` | The Docker image, and the port of the API on your machine | `8.4`, `8000` |

### Comments and quotes

A `#` after a space starts a comment. Put quotes around a value that holds one:

```dotenv
APP_ENV=local # my computer
DB_PASSWORD="a # b"
```

A boolean is `true` or `false`; `1`, `yes`, `on`, `0`, `no` and `off` work too. An integer is written with digits only.
A value that is neither, such as `APP_DEBUG=flase` or `SESSION_LIFETIME=2h`, stops the start with the name of the key.
An empty value is the default.

## Configuration files

Each file of the `config` directory returns a function that receives the environment, `Orbel\Config\Env`, and
returns the settings of the file:

```php
<?php

declare(strict_types=1);

use Orbel\Config\Env;

return static fn(Env $env): array => [
    'name' => $env->get('APP_NAME', 'Orbel API'),
    'env' => $env->get('APP_ENV', 'production'),
    'debug' => $env->bool('APP_DEBUG'),
];
```

The `Env` class reads a value with `get`, and converts it with `bool`, `int` or `hosts`. A file that returns anything
other than a function stops the application with the shape to write.

### Accessing configuration values

A class that needs a setting asks for `Orbel\Config\Config` in its constructor. The keys use "dot" syntax: the
name of the file, then the key inside it:

```php
use Orbel\Config\Config;

final readonly class Mailer
{
    public function __construct(private Config $config) {}

    public function sender(): string
    {
        return $this->config->string('app.name');
    }
}
```

The `string` and `bool` methods return a typed value, and `get` returns the raw value, with an optional default.

## Debug mode

The `app.debug` setting decides how much an unexpected error tells the client. With debug on, the response holds
the message and the trace of the error, and the `/docs` page is served.

Debug only works when `app.env` is `local`, `development` or `testing`. An API put online with any other value, such
as `production` or `staging`, never shows its errors, even if `APP_DEBUG=true` was left in its `.env` file.

In debug, the API answers `localhost` and the hosts of `APP_HOSTS` only. To call it from your phone or from another
container, add the name or the address that they use to `APP_HOSTS`.

> [!WARNING]
> Turn debug on only on your own machine, never on a server that other people reach.
