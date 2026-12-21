# Configuration

`routes.API` builds the app from an `orbel.Config`. `cmd/api` reads it from `.env` with
`orbel.LoadConfig(".env")`; a variable of the environment wins over the file. A setting that is wrong stops
the API at start with its name.

Copy `.env.example` to `.env` to start:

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

| Variable | Default | What it does |
| --- | --- | --- |
| `APP_NAME` | `Orbel API` | The title of the OpenAPI document |
| `APP_VERSION` | `1.0.0` | The version in the OpenAPI document |
| `APP_ENV` | `production` | The environment, such as `local` or `production` |
| `APP_DEBUG` | `false` | Shows `/docs`, `/openapi.json` and the message of internal errors; never on with `APP_ENV=production` |
| `HOST`, `PORT` | `127.0.0.1`, `8000` | Where the API listens |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn` or `error` |
| `DATABASE_URL` | none | `sqlite:...`, `postgres://...` or `mysql://...` |
| `STORAGE_DRIVER` | `json` | `json` (files in `storage/data`) or `database` |
| `STORAGE_PATH`, `CACHE_PATH`, `UPLOAD_PATH` | `storage/data`, `storage/cache`, `storage/uploads` | Folders of the tables, the cache and the uploads |
| `SESSION_LIFETIME` | `7200` | Seconds a session lasts |
| `SESSION_COOKIE` | `false` | Gives the session in a cookie too, for a browser |
| `TRUSTED_PROXIES` | none | Proxies whose `X-Forwarded-For` gives the client address: `10.0.0.0/8,192.168.1.10` |

## In code

A test or a program can write the configuration by hand: `orbel.New` gives each empty field its default.

```go
app, err := routes.API(orbel.Config{Environment: "testing", StoragePath: t.TempDir()})
```

`app.Config()` returns the configuration in use. `Config.Logger` is the `*slog.Logger` of the API, and
`Config.SessionStore` and `Config.RateCounter` replace where sessions and rate limits are kept.

Never deploy with `APP_DEBUG=true`.
