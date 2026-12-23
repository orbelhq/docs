# Rate limiting

## Introduction

Rate limiting protects your API from a client that sends too many requests, whether by mistake or on purpose. Orbel
counts the requests of each client, by IP address, over a window of time. An IPv6 client is counted by its `/64`
network. Every new project allows 60 requests a minute over all its routes.

This stops a client that sends too much, not an attack from many addresses at once: leave that one to your proxy or
your host.

## Limiting routes

### Every route

`throttle`, in `bootstrap/app.ts`, takes the number of requests and the window, in seconds:

```ts
return new App(config).use(throttle({ requests: 60, seconds: 60 }));
```

### One route

A route such as a sign-in deserves a lower limit of its own. Add it with the `use` method of the route:

```ts
route
  .post('/sessions')
  .summary('Sign in')
  .body(SignInParams)
  .returns(TokenResponse)
  .use(throttle({ requests: 5, seconds: 60 }))
  .handle(accounts.signIn),
```

Each call of `throttle` has its own count. For one count among several routes, give them the same value:

```ts
const signIns = throttle({ requests: 5, seconds: 60 });

return [
  route
    .post('/sessions')
    .summary('Sign in')
    .body(SignInParams)
    .returns(TokenResponse)
    .use(signIns)
    .handle(accounts.signIn),
  route
    .post('/sessions/browser')
    .summary('Sign in from a browser')
    .body(SignInParams)
    .returns(BrowserResponse)
    .use(signIns)
    .handle(accounts.signInBrowser),
];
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

The counts live in the memory of the process, so they are exact for one server. The memory keeps 100,000 clients in a
window. Beyond, a new client is counted with those of its network: `/16` in IPv4, `/48` in IPv6.

For several servers, give the limit a counter on a store that they share, such as Redis. `counter` is a value of yours,
with one method:

```ts
throttle({ requests: 60, seconds: 60, counter });
```

```ts
hit(client: string, until: number): Promise<number>;
```

`hit` adds one to the count of a client, and gives the new count. The count ends at `until`, in seconds since the Unix
epoch: another `until` is another count. When `hit` fails, the request answers `500`. Two limits that share a store each
need a counter of their own, such as one that puts the name of the limit in its keys.
