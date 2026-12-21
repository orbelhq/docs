# Logging

`app.Config().Logger` is the `*slog.Logger` of the API. Give it to the `Service` that logs, in its constructor:

```go
func (s *Service) Create(ctx context.Context, params CreateParams) (Order, error) {
	order, err := s.table.Create(ctx, params)
	if err == nil {
		s.log.InfoContext(ctx, "order created", slog.Int("id", order.ID))
	}

	return order, err
}
```

Each record is one line of text on the standard error, where `orbel serve` and `orbel logs` show it:

```text
time=2026-12-21T18:00:01.000Z level=INFO msg="order created" id=3
```

## Level

`LOG_LEVEL` in `.env` sets the lowest level written: `debug`, `info`, `warn` or `error`, `info` by default.

```ini
LOG_LEVEL=warn
```

## What Orbel logs for you

| When | Record |
| --- | --- |
| An unexpected error or a panic, the cause of a `500` | `level=ERROR msg="internal error"` with the error, method, path and request id, and the stack of a panic |
| Each request, at the `debug` level | `level=DEBUG msg=request` with the method, path, status, duration and request id |

A `404`, a `422` or any other problem is an answer to the client, not an error of the API: it is not logged. The
request line leaves out the query string, which can hold secrets, and carries the `X-Request-Id` of the
response, to find the line of a request a client reports.
