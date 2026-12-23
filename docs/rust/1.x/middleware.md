# Middleware

## Introduction

Middleware inspect and filter the requests that reach your application. A middleware may refuse a request that does not
say who sends it, limit how often a client calls the API, or add a header to every response. An Orbel middleware is a
layer of [tower](https://docs.rs/tower), as in Axum, so the ones that exist for them work here too.

## Defining middleware

The simplest middleware is an async function that either answers, or calls `next` to let the rest answer. Write yours in
a file of `src/bootstrap/`. This one only lets the requests that name their client through:

```rust
// src/bootstrap/require_client.rs
use orbel::axum::extract::Request;
use orbel::axum::middleware::Next;
use orbel::axum::response::Response;
use orbel::{Problem, Result, StatusCode};

/// Refuses a request that does not name its client.
pub(crate) async fn require_client(request: Request, next: Next) -> Result<Response> {
    if !request.headers().contains_key("x-client") {
        return Err(Problem::new(StatusCode::FORBIDDEN, "Name your client in X-Client."));
    }

    Ok(next.run(request).await)
}
```

Declare it in `src/bootstrap.rs`, so that the domains can use it:

```rust
mod require_client;

pub(crate) use require_client::require_client;
```

The client of a refused request receives problem details, as for any other error of the API. A middleware may also
change the answer of the rest:

```rust
/// Says in every answer which service gave it.
pub(crate) async fn name_service(request: Request, next: Next) -> Response {
    let mut response = next.run(request).await;
    response.headers_mut().insert("x-service", HeaderValue::from_static("shop"));

    response
}
```

`orbel::axum::middleware::from_fn` turns the function into a layer. A rule that needs the
[session](./sessions#checking-a-role), a table or a domain is no work for a middleware: write it in the handler or in
the service.

## Registering middleware

### Around some routes

To run a middleware around one route, add it with the `layer` method of the route:

```rust
post("/sessions", handlers::sign_in).summary("Sign in").layer(Throttle::new(5, Duration::from_mins(1))),
```

For several routes, a [group](./routing#route-groups) writes it once:

```rust
use orbel::axum::middleware::from_fn;

let admin = Routes::new([get("/stats", handlers::show).summary("Show what each user spent")]);

Routes::new([])
    .group("/admin", admin.require_session().layer(from_fn(require_client)))
    .with_state(StatsService::new(app.storage(), app.cache()))
```

They run after the route is found, the first one outermost, before the validation and the handler.

> [!NOTE]
> `layer` on a list of routes runs around all of them, those of a group that you add later included. Put the layer on
> the group when it is for the group alone.

### Around every route

To run a middleware for every request, register it in `src/bootstrap/app.rs`, the first one
outermost:

```rust
App::new(config)
    .layer(orbel::cors([HeaderValue::from_static("https://app.example.com")]))
    .layer(Throttle::new(60, Duration::from_mins(1)))
```

These run before the route is found, so they see every response, the errors included (`404`, `405`, `422`). Only `GET
/health`, `GET /ready`, the `421` to an unknown host and, in debug, `/docs` and `/openapi.json` answer before them.

## Built-in middleware

| Middleware | Page |
| --- | --- |
| `orbel::cors(origins)` | [CORS](./cors) |
| `Throttle::new(requests, window)` | [Rate limiting](./rate-limiting) |
