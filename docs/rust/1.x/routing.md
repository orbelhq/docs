# Routing

## Introduction

Every endpoint of an Orbel API is declared in the routes of its domain. A route ties an HTTP method and a path to the
handler that answers it. Orbel reads the types of the handler to validate requests, to write the OpenAPI document and to
expose the endpoint to AI agents, so an endpoint is described once.

## Basic routing

A route is a value. The routes of a domain are a list, which the function `routes` gives:

```rust
use orbel::{App, Routes, get, post};

use super::handlers;
use super::service::UserService;

/// The routes of the users: `src/bootstrap/routes.rs` lists them in a version.
pub(crate) fn routes(app: &App) -> Routes {
    Routes::new([
        get("/users", handlers::list).summary("List the users"),
        post("/users", handlers::create).summary("Create a user"),
        get("/users/{id}", handlers::show).summary("Show a user"),
    ])
    .with_state(UserService::new(app.storage()))
}
```

`with_state` gives the service to the handlers, which read it with `State`.

### The routes file

`src/bootstrap/routes.rs` lists the domains that each version serves, a line each:

```rust
pub fn api(config: Config) -> App {
    app(config)
        .version(1, users::routes)
        .version(1, products::routes)
        .seeds(seeds::users)
}
```

Every route of a version is served under its prefix, so the `/users` route above answers on `/v1/users`. The
application takes these calls. The ones about the domains go in `src/bootstrap/routes.rs`, and what every domain shares
in `src/bootstrap/app.rs`:

| Call | File | Effect |
| --- | --- | --- |
| `.version(1, users::routes)` | `routes.rs` | Serves the routes of this domain under `/v1`, see [Versioning](./versioning) |
| `.deprecate(1, since, sunset)` | `routes.rs` | Announces the end of a version |
| `.deprecation_link(1, "https://...")` | `routes.rs` | Links the page that explains it |
| `.routes(webhooks::routes)` | `routes.rs` | Serves routes outside every version, such as the webhook of a provider |
| `.seeds(seeds::users)` | `routes.rs` | Adds a [seed](./database#seeding) that `orbel db seed` runs, in order |
| `.layer(...)` | `app.rs` | Runs a [middleware](./middleware) around every route |
| `.session_store(...)` | `app.rs` | Keeps the [sessions](./sessions#several-servers) in a store that several servers share |

### Available methods

Orbel has a function for each HTTP method an API needs. Each one takes a path and a handler:

```rust
get(path, handler)
post(path, handler)
put(path, handler)
patch(path, handler)
delete(path, handler)
```

The handler is an async function that takes the [input](./validation), and gives a [response](./responses). Its types
are the contract of the route: a function that takes or gives something that Orbel cannot describe does not compile.

You never declare `HEAD` or `OPTIONS` routes yourself. A `HEAD` request is served by the `GET` route of the same
path, without the body, and Orbel answers `OPTIONS` for every known path.

> [!NOTE]
> The routes are checked when the application starts. A path declared twice, or a parameter that no handler reads, stops
> the start with a message that names the route, so the mistake is found before the first request.

## Route parameters

A segment wrapped in braces captures a part of the path:

```rust
get("/users/{id}", handlers::show).summary("Show a user"),
```

The handler reads it with `Path`, which gives its type:

```rust
pub(crate) async fn show(State(service): State<UserService>, Path(id): Path<i64>) -> Result<Resource<UserResponse>> {
    Ok(Resource(service.find(id).await?.into()))
}
```

A request whose segment does not match the type receives a `404`, before your code runs:

| Type of the handler | Matches |
| --- | --- |
| `Path<i64>` | An integer from 0, written without a leading zero |
| `Path<Uuid>` | A UUID, with `cargo add uuid --features serde` and `cargo add schemars --features uuid1` |
| `Path<String>` | Any single segment |
| `Path<(i64, String)>` | Two parameters, in the order of the path |

The same types appear in the OpenAPI document, so the clients of your API see them too.

## Describing a route

The calls after the handler complete the contract of the endpoint:

```rust
post("/orders", handlers::create).summary("Place an order").require_session().idempotent(),
```

| Option | Effect |
| --- | --- |
| `summary` | What the endpoint does, shown in OpenAPI and to MCP clients |
| `require_session` | Answers `401` without a valid [session](./sessions) |
| `require_precondition` | Answers `428` to a write without [`If-Match`](./http#concurrent-changes-with-if-match) |
| `idempotent` | Runs a request once, however many times it is sent, see [Idempotent requests](./idempotency) |
| `cache` | Lets clients reuse the answer of a `GET` for a while: `.cache(Duration::from_hours(1))` |
| `layer` | Runs a [middleware](./middleware) around this route only |
| `max_body` | The largest body, JSON or form, in bytes: `.max_body(1 << 20)` for 1 MiB. JSON stops at 128 KiB by default |
| `mcp` | Exposes the route as a tool of the [MCP](./mcp) endpoint |

Everything else is in the types of the handler: the params, the response, the status, the check of `If-Match`.

> [!TIP]
> Give every route a `summary`. It is the first thing a reader of your OpenAPI document and an AI agent see of
> the endpoint.

## Route groups

A group shares a prefix, a session or a middleware between several routes, so you write them once. It adds a list to the
one of the domain:

```rust
Routes::new([
    get("/products", handlers::list).summary("List the products"),
    get("/products/{id}", handlers::show).summary("Show a product"),
])
.group(
    "/products/{id}",
    Routes::new([
        patch("", handlers::update).summary("Change a product"),
        delete("", handlers::delete).summary("Delete a product"),
    ])
    .require_session(),
)
.with_state(ProductService::new(app.storage()))
```

Groups may be nested: the prefix and the middleware of the outer group come first.

## Standard handlers

Some endpoints do not answer JSON, such as a file to download or the metrics of a library. Their handler gives a
`Response` of Axum, which Orbel sends as it is:

```rust
use orbel::axum::response::{IntoResponse, Response};

/// Sends the metrics of the process.
pub(crate) async fn show(State(metrics): State<Metrics>) -> Response {
    ([(header::CONTENT_TYPE, "text/plain")], metrics.text()).into_response()
}
```

The route is declared like any other. To serve it outside every version, list its domain with `routes`:

```rust
app(config)
    .routes(metrics::routes)
    .version(1, users::routes)
```

It keeps the rest of the contract: its parameters are typed, and it may require a session.

## How requests are matched

A text of a path wins over a parameter, whatever the order of the list: `/users/me` is never taken for `/users/{name}`.
When no route matches, Orbel answers with an error that follows the HTTP specification:

| Request | Answer |
| --- | --- |
| `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | The route of that method |
| `HEAD` | The `GET` route, without the body |
| `OPTIONS` | `204` with an `Allow` header listing the methods of the path |
| Another method on a known path | `405` with an `Allow` header |
| An unknown path | `404` |

## Listing your routes

The `routes` command prints every route of the application, with its method, path, version, handler and summary:

```bash
orbel routes
```

When a script or an AI agent reads the list, ask for JSON instead. Each route then carries the schema of its input:

```bash
orbel routes --json
```
