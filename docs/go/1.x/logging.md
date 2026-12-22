# Logging

## Introduction

Logs tell you what your API is doing, and why a request failed. Orbel logs with the standard `log/slog` package:
each record is one line of text on the standard error, where `orbel serve` and `orbel logs` show it. Orbel already
logs the errors you need to know about.

## Writing log messages

`app.Config().Logger` is the `*slog.Logger` of the API. Give it to the `Service` that logs, in its constructor,
then write records with the context of the request:

```go
func (s *Service) Create(ctx context.Context, params CreateParams) (Order, error) {
	order, err := s.table.Create(ctx, params)
	if err == nil {
		s.log.InfoContext(ctx, "order created", slog.Int("id", order.ID))
	}

	return order, err
}
```

The record above is written as:

```text
time=2026-12-21T18:00:01.000Z level=INFO msg="order created" id=3 request_id=YEYYPOSNZCMGQOEWROZO2KI27X
```

The context gives the record its `request_id`: call `InfoContext(ctx, ...)`, not `Info(...)`. A
logger made with `WithGroup` writes it inside its group. For an error, return it
wrapped with what failed, `fmt.Errorf("save the order: %w", err)`: Orbel logs it once, with its request.

## Finding a bug

The response carries the same id in `X-Request-Id`. Copy it from the response, or ask your user for it, then search the
log:

```bash
orbel logs api | grep YEYYPOSNZCMGQOEWROZO2KI27X
```

You read all that the request did, your own records included, up to the error.

## Log levels

The `LOG_LEVEL` variable of `.env` sets the lowest level written: `debug`, `info`, `warn` or `error`, `info` by
default.

```ini
LOG_LEVEL=warn
```

## What Orbel logs for you

| When | Record |
| --- | --- |
| An error of `500` or more, or a panic | `level=ERROR msg="internal error"` with the error, method, path and request id, and the stack of a panic |
| Each request, at the `debug` level | `level=DEBUG msg=request` with the method, path, status, duration and request id |

A `404`, a `422` or any other problem below `500` is an answer to the client, not an error of the API, so it is not
logged.

## Keeping the log safe

Orbel leaves the query string, the headers and the body out of the log, and `log/slog` quotes the line breaks and
control characters of a value, so that a client cannot forge a record. The rest is up to you: never log a password, a
token or whole params, and never put a secret in the message of an error or in a path.

## Using another handler

Set `Logger` before you create the application, with any `slog.Handler`. Its records carry the `request_id` too:

```go
cfg.Logger = slog.New(slog.NewJSONHandler(os.Stderr, nil))
```
