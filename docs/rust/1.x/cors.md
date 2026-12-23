# CORS

## Introduction

A browser page served from another origin, such as `https://app.example.com`, may only call your API when the API
answers the CORS headers. The `orbel::cors` middleware answers them for you.

## Configuring CORS

Register the middleware first, in `src/bootstrap/app.rs`, with the origin of your page:

```rust
App::new(config)
    .layer(orbel::cors([HeaderValue::from_static("https://app.example.com")]))
    .layer(Throttle::new(60, Duration::from_mins(1)))
```

To allow several origins, add them to the list:

```rust
orbel::cors([
    HeaderValue::from_static("https://app.example.com"),
    HeaderValue::from_static("https://admin.example.com"),
])
```

`orbel::cors(Any)` opens the API to every site, with the `Any` of `tower_http::cors`. The function gives the
[`CorsLayer`](https://docs.rs/tower-http) of tower-http, whose methods change the rest.

The middleware answers the preflight `OPTIONS` requests itself, and adds the CORS headers to every other response, the
errors included, so the browser can read a `422` or a `404`. With a list of origins, every response names `Origin` in
`Vary`, so a shared cache never gives the answer of one origin to another.

## Credentials

A browser sends the [session cookie](./sessions#cookies-for-browsers) to another origin when the page asks for it,
`fetch(url, {credentials: 'include'})`, and the API allows it. Both must be on the same site, such as `app.example.com`
and `api.example.com`, as the cookie is `SameSite=Lax`: a page of another site uses the bearer token. Add
`allow_credentials` to a list of origins:

```rust
orbel::cors([HeaderValue::from_static("https://app.example.com")]).allow_credentials(true)
```

The answers then carry `Access-Control-Allow-Credentials: true`.

> [!WARNING]
> Credentials are never allowed for `*`: the API does not start. Unsafe requests sent with the cookie still need the
> `X-CSRF-Token` header, see [Sessions](./sessions#cookies-for-browsers).
