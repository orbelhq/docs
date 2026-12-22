# Rate limiting

## Introduction

Rate limiting protects your API from a client that sends too many requests, whether by mistake or on purpose.
`app.Throttle` counts the requests of each client, by IP address, over a window of time. An IPv6 client is counted
by its `/64` network.

This stops a client that sends too much, not an attack from many addresses at once: leave that one to your proxy or
your host.

## Limiting routes

### Every route

The skeleton limits every route in `routes/api.go`, to 60 requests a minute:

```go
app.Use(app.Throttle("api", 60, time.Minute))
```

### One route

A route such as a sign-in deserves a stricter limit of its own:

```go
orbel.Post(r, "/sessions", auth.Create).Use(app.Throttle("login", 5, time.Minute))
```

The name keys the counts of a limit. Keep it in `snake_case`, and unique.

## The responses

Every response carries the `RateLimit-Limit`, `RateLimit-Remaining` and `RateLimit-Reset` headers. Beyond the
limit, the API answers `429`, with a `Retry-After` header that tells the client when to try again.

## Behind a load balancer

Behind a load balancer, the address of the connection is the one of the proxy. List the proxies in `.env`, so that
each client is counted by its own address, read from `X-Forwarded-For`:

```ini
TRUSTED_PROXIES=10.0.0.0/8
```

## Several instances

The counts live in the memory of the process, so they are exact for one instance of the API. The memory keeps 100,000
clients in a window. Beyond, a new client is counted with those of its network: `/16` in IPv4, `/48` in IPv6. For several
instances, set `Config.RateCounter` to a counter on a store they share, such as Redis. A counter has one method:

```go
Hit(ctx context.Context, key string, window time.Duration) (int, error)
```
