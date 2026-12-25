# Logging

## Introduction

Logs tell you what your API is doing, and why a request failed. Orbel logs with the standard `log/slog` package: each
record is one line of text on the standard error, where `orbel serve` and `orbel logs` show it. Orbel already logs the
errors you need to know about.

## Writing log messages

`app.Config().Logger` is the `*slog.Logger` of the API. Give it to the service that logs, in its constructor:

```go
handler := NewHandler(NewService(app.Cache(), app.Config().Logger, orders))
```

Then write records with the context of the request:

```go
s.log.InfoContext(ctx, "stats computed", slog.Int("least", 100))
```

The message above is written as:

```text
time=2026-12-23T11:36:00.697Z level=INFO msg="stats computed" least=100 request_id=VBUILQUGB73PXSHIS64G7HAW6X
```

The context gives the record its `request_id`: call `InfoContext(ctx, ...)`, not `Info(...)`. The levels are `debug`,
`info`, `warn` and `error`.

### Logging an error

Return the errors that you cannot handle, wrapped with what failed: Orbel logs them once, with their request, and
answers `500`:

```go
return nil, fmt.Errorf("read the totals: %w", err)
```

## Finding a bug

Every line written during a request holds its `request_id`, and the response carries the same id in
`X-Request-Id`. Copy it from the response, or ask your user for it, then search the log:

```bash
docker compose logs api | grep VBUILQUGB73PXSHIS64G7HAW6X
```

You read all that the request did, your own lines included, up to the error and its causes.

When the request carries a valid `traceparent` header (W3C Trace Context), its lines hold the `trace_id` too, so you
find them with those of your other services.

## Log levels

The `LOG_LEVEL` key of `.env` sets the lowest level written: `debug` in the `.env` of a new project, and `info` without
the key:

```ini
LOG_LEVEL=warn
```

The line that each request writes has a level of its own, `ACCESS_LOG_LEVEL`, `debug` without the key. Set it to `info`
to keep one line per request in production.

## Writing JSON

A tool that collects the logs reads JSON more easily. Set `LOG_FORMAT`, `text` by default:

```ini
LOG_FORMAT=json
```

Each line is then a JSON object, with its `time` in UTC:

```json
{"time":"2026-12-25T06:51:56.107Z","level":"INFO","msg":"request","method":"GET","path":"/ready","status":200,"duration":1121000,"request_id":"..."}
```

The `duration` is in nanoseconds.

The driver of MySQL writes lines of its own, in text. Send them to the same log in
[`cmd/api/main.go`](./configuration#changing-the-configuration-in-code), which then imports `log/slog` and
`github.com/go-sql-driver/mysql`:

```go
err := orbel.Serve(bootstrap.API, func(cfg *orbel.Config) {
	_ = mysql.SetLogger(slog.NewLogLogger(cfg.Logger.Handler(), slog.LevelWarn))
})
```

## What Orbel logs for you

| When | Record |
| --- | --- |
| An error of `500` or more, or a panic | `level=ERROR msg="internal error" error="disk is full" method=GET path=/v1/users request_id=...`, with the `stack` of a panic |
| Each request, at the [`ACCESS_LOG_LEVEL`](#log-levels) | `level=DEBUG msg=request method=GET path=/v1/users status=200 duration=3.1ms request_id=...` |
| The API starts | `level=INFO msg=serving name="Orbel API" address=http://127.0.0.1:8000` |
| The API starts, and its replica does not answer | `level=WARN msg="the replica does not answer" error="the replica of DATABASE_READ_URL: ..."` |
| The API starts to stop | `level=INFO msg="shutting down" timeout=10s` |

A `404`, a `422` or any other error below `500` is an answer to the client, not an error of the API, so it is not
logged. A client that leaves before its answer is not an error either: the access log shows its request with the status
`499`.

## Keeping the log safe

Orbel leaves the query string, the headers and the body out of the log, and `log/slog` quotes the line breaks and
control characters of a value, so that a client cannot forge a record. Give what a client sent as an attribute,
`slog.String("name", name)`, never inside the message.

The values that PostgreSQL and MySQL quote in their errors, such as the email that another row has, are written
`[hidden]`. Orbel knows their messages in English, the default of both.

The rest is up to you: never log a password, a token or a whole input, and never put a secret in the message of an
error or in a path.

## Using another handler

Set the `Logger` of the configuration in [`cmd/api/main.go`](./configuration#changing-the-configuration-in-code), with any
`slog.Handler`. Its records carry the `request_id` too:

```go
cfg.Logger = slog.New(slog.NewJSONHandler(os.Stderr, nil))
```

This logger has a level and a format of its own, so `LOG_LEVEL` and `LOG_FORMAT` no longer apply. `orbel serve` and the
other `orbel` commands build the application from `.env` alone, so they keep its log: start the API with
`go run ./cmd/api` to see yours.
