# Configuration

## Introduction

Everything that changes from one machine to another, such as the address of the database, is a setting of the
environment. On your machine, the settings live in the `.env` file. What does not change, such as the versions of the
API and its middleware, is code: it is declared in [`bootstrap/`](./structure#the-bootstrap-directory). There is no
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
| `MAX_CONNECTIONS_PER_CLIENT` | The most [connections](./rate-limiting#limiting-connections) that a client keeps open, `0` for no limit | `0` |
| `LOG_LEVEL` | The lowest level written to the [log](./logging): `debug`, `info`, `warn` or `error` | `info` |
| `LOG_FORMAT` | `text`, or [`json`](./logging#writing-json) for a tool that collects the logs | `text` |
| `ACCESS_LOG_LEVEL` | The level of the line that each request writes in the log | `debug` |

### Timeouts

A server that waits for ever may be held by a slow client, so each wait has an end, in seconds:

| Key | How long the API waits | Default |
| --- | --- | --- |
| `READ_HEADER_TIMEOUT` | For the headers of a request | `10` |
| `READ_TIMEOUT` | For the whole request, its body included | `60` |
| `WRITE_TIMEOUT` | For the handler and its answer | `60` |
| `IDLE_TIMEOUT` | For the next request of a connection | `120` |
| `SHUTDOWN_TIMEOUT` | For the requests in flight, once the API stops | `10` |

The context of a request ends 2 seconds before `WRITE_TIMEOUT`, or at half of it when it is under 4 seconds. A handler
that still waits, for a database that no longer answers or for another service, then stops, and the client gets a `503`.
This works for each call that takes the context of the request, `r.Context()`: always give it. Raise `WRITE_TIMEOUT` for a
route that needs longer.

> [!NOTE]
> A [standard handler](./routing#standard-handlers) keeps its context, as it may stream: give its queries a deadline of
> their own.

### Comments, quotes and types

A `#` after a space starts a comment. Put quotes around a value that holds one:

```ini
APP_ENV=local # my computer
MAIL_PASSWORD="a # b"
```

A boolean is `true` or `false`; `1`, `yes`, `on`, `0`, `no` and `off` work too. An integer is written with digits only.
A value that is neither, such as `APP_DEBUG=flase` or `SESSION_LIFETIME=2h`, stops the start with the name of the key.

## Reading a setting

Your code may have settings of its own, such as the address that sends the mails. Add the key to `.env` and to
`.env.example`, then read it from the variables of the configuration, in the `Routes` of the domain that needs it or in
the [module](./layers#the-module) of a domain in layers, and give the value to a constructor:

```go
sender := app.Config().Variables.Get("MAIL_SENDER", "api@example.com")
handler := NewHandler(NewService(app.Storage(), sender))
```

| Method | Gives |
| --- | --- |
| `Get(name, fallback)` | The text |
| `Bool(name, fallback)` | A boolean, or an error |
| `Int(name, fallback)` | An integer, or an error |

A [test](./testing) sets a variable with `t.Setenv`. The variables may hold secrets, so the text of a `Config` in a log
never shows them.

## Changing the configuration in code

`cmd/api/main.go` starts the API with `orbel.Serve`, which reads `.env` and the environment. The `Logger`
has no key, because it is a value of your program: see [Logging](./logging#using-another-handler). Set it in a function
that `orbel.Serve` calls before it builds the API:

```go
err := orbel.Serve(bootstrap.API, func(cfg *orbel.Config) {
	cfg.Logger = slog.New(slog.NewJSONHandler(os.Stderr, nil))
})
```

> [!NOTE]
> This is the program of the API: the image of Docker, a binary, or `go run ./cmd/api`. `orbel serve` and the other
> `orbel` commands build the application from `.env` alone: they keep the default logger.

## Debug mode

`APP_DEBUG` decides how much an unexpected error tells the client. With debug on, the response holds
the message of the error, and the `/docs` page is served.

Debug only works when `APP_ENV` is `local`, `development` or `testing`. An API put online with any other value, such
as `production` or `staging`, never shows its errors, even if `APP_DEBUG=true` was left in its `.env` file.

In debug, the API answers `localhost` and the hosts of `APP_HOSTS` only. To call it from your phone or from another
container, add the name or the address that they use to `APP_HOSTS`.

> [!WARNING]
> Turn debug on only on your own machine, never on a server that other people reach.
