# Configuration

## Introduction

An Orbel application is built from an `orbel.Config`. In a project, `cmd/api` reads it from the `.env` file with
`orbel.LoadConfig(".env")`, and `routes.API` builds the application from it. A variable of the environment wins
over the file, and a setting that is wrong stops the API at start, with its name.

## Environment configuration

To start, copy `.env.example` to `.env`:

```ini
APP_NAME="Orbel API"
APP_ENV=local
APP_DEBUG=true
HOST=127.0.0.1
PORT=8000
LOG_LEVEL=debug
DATABASE_URL=sqlite:storage/database.sqlite
STORAGE_DRIVER=json
```

Orbel reads the following variables:

| Variable | Default | What it does |
| --- | --- | --- |
| `APP_NAME` | `Orbel API` | The title of the OpenAPI document |
| `APP_VERSION` | `1.0.0` | The version in the OpenAPI document |
| `APP_ENV` | `production` | The environment, such as `local` or `production` |
| `APP_DEBUG` | `false` | Shows `/docs`, `/openapi.json` and the message of internal errors; only when `APP_ENV` is `local`, `development` or `testing` |
| `APP_HOSTS` | any host; only `localhost` in debug | The [hosts](./http#host-and-production) that the API answers, separated by commas |
| `HOST`, `PORT` | `127.0.0.1`, `8000` | Where the API listens |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn` or `error` |
| `DATABASE_URL` | none | `sqlite:...`, `postgres://...` or `mysql://...` |
| `STORAGE_DRIVER` | `json` | `json` (files in `storage/data`) or `database` |
| `STORAGE_PATH`, `CACHE_PATH`, `UPLOAD_PATH` | `storage/data`, `storage/cache`, `storage/uploads` | Folders of the tables, the cache and the uploads |
| `SESSION_LIFETIME` | `7200` | Seconds a session lasts |
| `SESSION_COOKIE` | `false` | Gives the session in a cookie too, for a browser |
| `TRUSTED_PROXIES` | none | Proxies whose `X-Forwarded-For` gives the client address: `10.0.0.0/8,192.168.1.10` |

A `#` after a space starts a comment. Put quotes around a value that holds one:

```ini
APP_ENV=local # my computer
APP_NAME="Orders # 1"
```

> [!WARNING]
> Never deploy with `APP_DEBUG=true`.

## Configuration in code

A test or a program may write the configuration by hand. `orbel.New` gives each empty field its default:

```go
app, err := routes.API(orbel.Config{Environment: "testing", StoragePath: t.TempDir()})
```

### Accessing the configuration

`app.Config()` returns the configuration in use. Some of its fields replace a part of Orbel:

| Field | What it holds |
| --- | --- |
| `Config.Logger` | The `*slog.Logger` of the API, see [Logging](./logging) |
| `Config.SessionStore` | Where the [sessions](./sessions) are kept |
| `Config.RateCounter` | Where the [rate limits](./rate-limiting) are counted |
