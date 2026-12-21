# Rate limiting

`app.Throttle` limits each client, by IP address, to a number of requests per window. The skeleton limits every
route in `routes/api.go`:

```go
app.Use(app.Throttle("api", 60, time.Minute))
```

A stricter limit on one route:

```go
orbel.Post(r, "/sessions", auth.Create).Use(app.Throttle("login", 5, time.Minute))
```

Every response carries `RateLimit-Limit`, `RateLimit-Remaining` and `RateLimit-Reset`. Beyond the limit, the API
answers `429` with `Retry-After`.

The name keys the counts of that limit: keep it in `snake_case` and unique. An IPv6 client is counted by its
`/64` network.

## Behind a load balancer

The address of the connection is then the one of the proxy. List the proxies in `.env`, so that each client is
counted by its own address from `X-Forwarded-For`:

```ini
TRUSTED_PROXIES=10.0.0.0/8
```

## Several instances

The counts live in the memory of the process: exact for one instance of the API. For several instances, set
`Config.RateCounter` to a counter on a store they share, such as Redis. It has one method:

```go
Hit(ctx context.Context, key string, window time.Duration) (int, error)
```
