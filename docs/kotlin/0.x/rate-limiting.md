# Rate limiting

## Introduction

Rate limiting protects your API from a client that sends too many requests, whether by mistake or on purpose. Orbel
counts the requests of each client, by IP address, over a window of time. An IPv6 client is counted by its `/64`
network. Every new project allows 60 requests a minute over all its routes.

This stops a client that sends too much, not an attack from many addresses at once: leave that one to your proxy or
your host.

## Limiting routes

### Every route

`throttle`, in `bootstrap/App.kt`, takes the number of requests and the window:

```kotlin
fun createApp(config: Config): OrbelApp =
    OrbelApp(config).apply {
        use(throttle(requests = 60, window = 1.minutes))
    }
```

### One route

A route such as a sign-in deserves a lower limit of its own. Add it with `use`, in the block of the route:

```kotlin
post("/sessions") {
    summary = "Sign in"
    use(throttle(requests = 5, window = 1.minutes))
    handle(accounts::signIn)
}
```

Each call of `throttle` has its own count. For one count among several routes, give them the same value:

```kotlin
val signIns = throttle(requests = 5, window = 1.minutes)
return routes {
    post("/sessions") {
        summary = "Sign in"
        use(signIns)
        handle(accounts::signIn)
    }
    post("/sessions/browser") {
        summary = "Sign in from a browser"
        use(signIns)
        handle(accounts::signInBrowser)
    }
}
```

## The responses

Every response of a limited route tells the client its limit and what is left of it, in the two headers of the current
IETF draft:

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

## Several servers

The counts live in the memory of the process, so they are exact for one server. The memory keeps 100,000 clients in a
window. Beyond, the new clients are counted by network, then all together.

For several servers, count in the database that they share. Create the table with a migration:

```sql
CREATE TABLE counters (id VARCHAR(64) PRIMARY KEY, hits BIGINT NOT NULL, expires_at BIGINT NOT NULL);
CREATE INDEX counters_expires_at ON counters (expires_at);
```

Then give the limit its counter, `app.counter`, with a name of its own:

```kotlin
use(throttle(requests = 5, window = 1.minutes, counter = app.counter("sign-in")))
```

Each request then writes in the database, a refused one too. Keep this counter for the few routes that need one exact
count, such as a sign-in.

### A counter of your own

For another store, such as Redis, write a `RateCounter`. It is one function, which adds one to the count of a client and
gives the new count:

```kotlin
val counter = RateCounter { client, until -> redis.countOf("api:$client:$until") }

use(throttle(requests = 60, window = 1.minutes, counter = counter))
```

Here `redis.countOf` is a function of yours. The count ends at `until`, in seconds since the Unix epoch: another `until`
is another count. Two limits that share a store each need a name of their own in its keys, such as `api` above.

When a counter fails, or does not answer within 5 seconds, the request answers `503`: a store that is down lifts no
limit.
