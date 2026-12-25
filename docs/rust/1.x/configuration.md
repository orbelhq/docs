# Configuration

## Introduction

Everything that changes from one machine to another, such as the address of the database, is a setting of the
environment. On your machine, the settings live in the `.env` file. What does not change, such as the versions of the
API and its middleware, is code: it is declared in [`src/bootstrap/`](./structure#the-bootstrap-directory). There is no
`config/` folder.

## Environment configuration

When a project is created, `.env.example` is copied to `.env`. Each line sets one value:

```ini
APP_NAME="Orbel API"
APP_ENV=local
APP_DEBUG=true
```

A variable of the process environment, such as one set by your hosting, wins over the line of the file. The API reads
its settings when it starts: restart it after a change.

> [!WARNING]
> Never commit your `.env` file. It holds the secrets of one machine, and every machine has its own.

Orbel reads the following keys:

| Key | What it sets | Default |
| --- | --- | --- |
| `APP_NAME`, `APP_VERSION` | The title and the version of the [OpenAPI](./openapi) document | `Orbel API`, `1.0.0` |
| `APP_ENV`, `APP_DEBUG` | [Debug mode](#debug-mode) | `production`, `false` |
| `APP_HOSTS` | The [hosts](./http#host-and-production) that the API answers, separated by commas | any host; only `localhost` in debug |
| `HOST`, `PORT` | The address that the API listens on; `0.0.0.0` answers every network | `127.0.0.1`, `8000` |
| `DATABASE_URL` | The address of the [database](./database) | `sqlite:storage/database.sqlite` |
| `DATABASE_READ_URL` | The address of a [replica](./database#reading-a-replica) that your code may read | None |
| `DATABASE_MAX_CONNECTIONS` | The most [connections](./database#connections) that the API keeps open | `25` |
| `DATABASE_TIMEOUT` | How long PostgreSQL, MySQL or MariaDB runs a [statement](./database#slow-statements), in seconds; `0` for no limit | `30` |
| `CACHE_PATH` | The folder of the [cache](./cache), which holds the sessions too | `storage/cache` |
| `UPLOAD_PATH` | The folder of the [files](./uploads) that clients send | `storage/uploads` |
| `IDEMPOTENCY_LIFETIME` | How long the answer of an [idempotent route](./idempotency) is kept, in seconds | `86400` |
| `SESSION_LIFETIME` | How long a [session](./sessions) lasts, in seconds | `7200` |
| `SESSION_COOKIE` | [Sessions](./sessions#cookies-for-browsers) kept in a cookie too, for a browser | `false` |
| `TRUSTED_PROXIES` | The proxies trusted for the address of the client, see [Rate limiting](./rate-limiting#behind-a-proxy) | none |
| `LOG_LEVEL` | The lowest level written to the [log](./logging): `trace`, `debug`, `info`, `warn` or `error` | `info` |
| `ACCESS_LOG_LEVEL` | The level of the line that each request writes in the log | `debug` |

### Timeouts

A server that waits for ever may be held by a slow client, so each wait has an end, in seconds:

| Key | How long the API waits | Default |
| --- | --- | --- |
| `READ_HEADER_TIMEOUT` | For the headers of a request | `10` |
| `READ_TIMEOUT` | For the whole request, its body included | `60` |
| `WRITE_TIMEOUT` | For the handler and its answer | `60` |
| `SHUTDOWN_TIMEOUT` | For the requests in flight, once the API stops | `10` |

A request that comes too slowly answers `408`, and a handler that takes too long `503`.

### Comments, quotes and types

A `#` after a space starts a comment. Put quotes around a value that holds one:

```ini
APP_ENV=local # my computer
MAIL_PASSWORD="a # b"
```

A boolean is `true` or `false`, and an integer is written with digits only. Any other value, such as
`APP_DEBUG=yes` or `SESSION_LIFETIME=2h`, stops the start with a message that names the key.

## Reading a setting

Your code may have settings of its own, such as the address that sends the mails. Add the key to `.env` and to
`.env.example`, then read it from the variables of the configuration, in `src/bootstrap/app.rs` or in the `routes` of
the domain that needs it:

```rust
let sender: Result<Option<String>, ConfigError> = app.config().variables.get("MAIL_SENDER");
```

The value is read as the type that you ask for, here a `String`. It is `None` when the key is missing or empty, and an
error that names the key when its text is not of this type. To stop the start on such a mistake, read the setting in
`src/main.rs`, where `?` gives the error:

```rust
let config = Config::load(Path::new(".env"))?;
let port: Option<u16> = config.variables.get("MAIL_PORT")?;
```

For a password or a key, ask for an `orbel::Secret`: it never shows its text in a log, and `expose` reads it.

## Changing the configuration in code

`Config::load` gives the settings as a `Config`, a struct whose fields you may change before `api` receives it. A
[test](./testing#changing-a-setting) does so:

```rust
Client::new(|config| app::api(Config { debug: true, ..config })).await?
```

## Debug mode

`APP_DEBUG` decides how much an unexpected error tells the client. With debug on, the response holds
the message of the error, and the `/docs` page is served.

Debug only works when `APP_ENV` is `local`, `development` or `testing`. An API put online with any other value, such
as `production` or `staging`, never shows its errors, even if `APP_DEBUG=true` was left in its `.env` file.

In debug, the API answers `localhost` and the hosts of `APP_HOSTS` only. To call it from your phone or from another
container, add the name or the address that they use to `APP_HOSTS`.

> [!WARNING]
> Turn debug on only on your own machine, never on a server that other people reach.
