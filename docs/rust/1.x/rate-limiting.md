# Rate limiting

## Introduction

Rate limiting protects your API from a client that sends too many requests, whether by mistake or on purpose. Orbel
counts the requests of each client, by IP address, over a window of time. An IPv6 client is counted by its `/64`
network. Every new project allows 60 requests a minute over all its routes.

This stops a client that sends too much, not an attack from many addresses at once: leave that one to your proxy or
your host.

## Limiting routes

### Every route

`Throttle`, in `src/bootstrap/app.rs`, takes the number of requests and the window:

```rust
App::new(config).layer(Throttle::new(60, Duration::from_mins(1)))
```

### One route

A route such as a sign-in deserves a lower limit of its own. Add it with the `layer` method of the
route:

```rust
post("/sessions", handlers::sign_in).summary("Sign in").layer(Throttle::new(5, Duration::from_mins(1))),
```

Each `Throttle::new` has its own count. For one count among several routes, give them clones of the same value:

```rust
let sign_ins = Throttle::new(5, Duration::from_mins(1));

Routes::new([
    post("/sessions", handlers::sign_in).summary("Sign in").layer(sign_ins.clone()),
    post("/sessions/browser", handlers::sign_in_browser).summary("Sign in from a browser").layer(sign_ins),
])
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

## Several servers

The counts live in the memory of the program, so they are exact for one server. The memory keeps 100,000 clients in a
window. Beyond, a new client is counted with those of its network: `/16` in IPv4, `/48` in IPv6.

For several servers, give the limit a name and a counter on a store that they share, such as Redis. `counter` is a value
of yours:

```rust
Throttle::new(60, Duration::from_mins(1)).shared("api", Arc::new(counter))
```

It implements the trait `RateCounter`, with one method and the crate `async-trait`:

```rust
#[async_trait]
impl RateCounter for Hits {
    async fn hit(&self, limit: &str, client: IpAddr, until: u64) -> io::Result<u32> {
        // adds one to the count of this client for this limit, in one step, and gives the new count
    }
}
```

The count ends at `until`, in seconds since the Unix epoch: another `until` is another count. When `hit` fails, the
request answers `503`, as when it takes more than 5 seconds.
[Its documentation](https://docs.rs/orbel/latest/orbel/trait.RateCounter.html) shows one on PostgreSQL.

Add the limit to the [checks](./responses#health) of the API, so that `GET /ready` answers `503` while the counter does
not count:

```rust
let limit = Throttle::new(60, Duration::from_mins(1)).shared("api", Arc::new(counter));
let checked = limit.clone();

App::new(config).checks(move || checked.clone().check()).layer(limit)
```

The API then does not start while its counter fails.
