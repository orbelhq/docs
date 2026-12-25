# Rate limiting

## Introduction

Rate limiting protects your API from a client that sends too many requests, whether by mistake or on purpose. Orbel
counts the requests of each client, by IP address, over a window of time. An IPv6 client is counted by its `/64`
network. Every new project allows 60 requests a minute over all its routes.

This stops a client that sends too much, not an attack from many addresses at once: leave that one to your proxy or
your host.

## Limiting routes

### Every route

`app.Throttle`, in `bootstrap/app.go`, takes the number of requests and the window:

```go
app.Use(app.Throttle(60, time.Minute))
```

### One route

A route such as a sign-in deserves a lower limit of its own. Add it with the `Use` method of the route:

```go
orbel.Post("/sessions", handler.SignIn).Summary("Sign in").Use(app.Throttle(5, time.Minute)),
```

Each call of `app.Throttle` has its own count. For one count among several routes, give them the same value:

```go
signIns := app.Throttle(5, time.Minute)

return orbel.Routes{
	orbel.Post("/sessions", handler.SignIn).Summary("Sign in").Use(signIns),
	orbel.Post("/sessions/browser", handler.SignInBrowser).Summary("Sign in from a browser").Use(signIns),
}
```

## The responses

Every response tells the client its limit and what is left of it, in the two headers of the current IETF draft:

```http
RateLimit-Policy: "60-per-60s";q=60;w=60
RateLimit: "60-per-60s";a=59;w=42
```

| Value | Meaning |
| --- | --- |
| `"60-per-60s"` | The name of the limit, the same in the two headers |
| `q` and `w` of `RateLimit-Policy` | The number of requests, and the window in seconds |
| `a` and `w` of `RateLimit` | The requests that are left, and the seconds until the window ends |

A route with a limit of its own lists both limits. Beyond one of them, the answer is `429 Too Many Requests`, with a
`Retry-After` header that tells the client when to try again.

## Behind a proxy

Behind a load balancer or a proxy, every request seems to come from the proxy. List the addresses of your proxies
in the `TRUSTED_PROXIES` key of `.env`, as addresses or ranges:

```ini
TRUSTED_PROXIES=10.0.0.0/8,192.168.1.10
```

The address of the client is then read from `X-Forwarded-For`. Without the key, the header is never read, so a
client cannot forge its address.

## Limiting connections

`MAX_CONNECTIONS_PER_CLIENT`, optional, is the most connections that a client keeps open at once. The API closes at once
the ones beyond:

```ini
MAX_CONNECTIONS_PER_CLIENT=100
```

A client is counted as above: by its IP address, or its `/64` network in IPv6. The proxies of `TRUSTED_PROXIES` have no
limit, as each one carries the connections of many clients: list yours there before you set this key.

## Several servers

The counts live in the memory of the program, so they are exact for one server. The memory keeps 100,000 clients in a
window. Beyond, a new client is counted with those of its network: `/16` in IPv4, `/48` in IPv6.

Several servers count together in the database that they share. Create the table of the counts with a
[migration](./database#writing-migrations), the same for SQLite, PostgreSQL and MySQL:

```sql
CREATE TABLE counters (id VARCHAR(64) PRIMARY KEY, hits BIGINT NOT NULL, expires_at BIGINT NOT NULL);
CREATE INDEX counters_expires_at ON counters (expires_at);
```

Then name the counter in `bootstrap/app.go`, before the first `app.Throttle`:

```go
app.RateCounter(orbel.NewDatabaseCounter(app))
app.Use(app.Throttle(60, time.Minute))
```

Each request that is counted writes a row. The API deletes those of the windows that ended every hour, and
`orbel cache prune` does it too. The API does not start while the counter fails, such as without its table, and
[`GET /ready`](./responses#health) answers `503`.

### A counter of your own

A counter on another store, such as Redis, is a type of yours with one method:

```go
Hit(ctx context.Context, key string, window time.Duration) (int, error)
```

`Hit` adds one to a key for the current window, and gives the new count. When it fails, the request answers `500`. Give
the counter to `app.RateCounter` in the same way.
