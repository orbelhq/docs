# Handlers

## Introduction

A handler is the function that answers an endpoint. The `handlers.rs` of the users answers the requests that read,
create and change users, and the routes of the domain only point to its functions. It knows HTTP and nothing of the
storage: each function calls the service of the domain, and gives its result as a response.

## Writing handlers

A handler is an async function of Axum. It takes what it needs as arguments, called extractors, and gives a response:

```rust
use orbel::{Path, Resource, Result, State};

use super::response::UserResponse;
use super::service::UserService;

/// Shows a user. An unknown id answers 404 by itself.
pub(crate) async fn show(State(service): State<UserService>, Path(id): Path<i64>) -> Result<Resource<UserResponse>> {
    Ok(Resource(service.find(id).await?.into()))
}
```

Once the function exists, point a route to it:

```rust
get("/users/{id}", handlers::show).summary("Show a user"),
```

The `find` method of the service gives the error of an unknown user. The `?` turns it into a
[problem](./responses#errors), which Orbel answers with `404`.

### The usual handlers

The domains that `orbel make resource` writes have the same five handlers, and yours may add verbs of the business,
such as `deactivate`:

| Function | Route |
| --- | --- |
| `list` | `GET /users` |
| `show` | `GET /users/{id}` |
| `create` | `POST /users` |
| `update` | `PATCH /users/{id}` |
| `delete` | `DELETE /users/{id}` |
| `deactivate` | `POST /users/{id}/deactivate` |

## Reading the request

Each argument takes a part of the request, already checked, see [Validation](./validation). A handler takes five of them
at most, and the body comes last:

```rust
/// Changes the fields sent, unless `If-Match` names another version of the user.
pub(crate) async fn update(
    State(service): State<UserService>,
    Path(id): Path<i64>,
    precondition: Precondition,
    Json(params): Json<UpdateParams>,
) -> Result<Resource<UserResponse>> {
    let updated = service.update(id, params, precondition.on(UserResponse::from)).await?;

    Ok(Resource(updated.into()))
}
```

| Argument | What it gives |
| --- | --- |
| `State(service): State<UserService>` | What `with_state` gave to the routes |
| `Path(id): Path<i64>` | The parameters of the path |
| `Query(params): Query<ListParams>` | The query string |
| `paging: Paging` | The page of a list, see [Pagination](./responses#pagination) |
| `session: Session<SignedIn>` | The session, behind [`require_session`](./sessions) |
| `precondition: Precondition` | The check of `If-Match`, see [Concurrent changes](./http#concurrent-changes-with-if-match) |
| `ClientIp(address): ClientIp` | The IP address of the client |
| `headers: HeaderMap` | The headers |
| `Json(params): Json<CreateParams>` | The JSON body |
| `Form(params): Form<CreateParams>` | A form, with its [files](./uploads) |

When the client leaves, Orbel stops the handler at its next `await`.

### Services

What the handlers need is their state, which `routes` builds from the application:

```rust
.with_state(UserService::new(app.storage()))
```

| Call | What it gives |
| --- | --- |
| `app.storage()` | The [tables](./tables) |
| `app.sessions()` | The [sessions](./sessions) |
| `app.cache()` | The [cache](./cache) |
| `app.uploads()` | The [files](./uploads) that clients sent |
| `app.config()` | The [settings](./configuration#reading-a-setting) |

A state is a type that you can clone. When the handlers need two values, group them in a struct, as the
[sign-in](./sessions#starting-a-session) does.

## Return values

A handler answers a **response**, never a model. The response is the public JSON contract of the API, so the model can
change without breaking the clients. The type that the handler gives decides the status:

| Return type | Answer |
| --- | --- |
| `Resource<UserResponse>` | `200` with `{"data": {...}}` |
| `Page<UserResponse>` | `200` with `data` and `meta` |
| `Created<UserResponse>` | `201` with `{"data": {...}}` and `Location: /v1/users/3` |
| `Accepted<UserResponse>` | `202`, for work that ends later |
| `NoContent` | `204 No Content` |
| `([(HeaderName, String); 1], Resource<UserResponse>)` | The same, with headers that you choose |

A handler that may refuse gives a `Result` of one of these types, whose error is a [`Problem`](./responses#errors).

To learn how to write a response, see [Responses and errors](./responses).
