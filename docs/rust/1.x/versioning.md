# Versioning

## Introduction

Once clients depend on your API, an endpoint can no longer change its contract. Orbel lets you publish a new
version next to the old one instead: `src/bootstrap/routes.rs` lists the domains of each version, served under its own
prefix.

```rust
app(config)
    .version(1, users::routes)
    .version(1, products::routes)
    .version(2, users_v2::routes)
    .version(2, products::routes)
```

Adding a route or a field to a response breaks no client, so it needs no new version. Removing or renaming a field,
requiring a new one and answering another status do.

## Starting a new version

The `version new` command starts the next version. In `src/bootstrap/routes.rs`, it copies the lines of the
last version:

```bash
orbel version new
```

`/v2` then answers next to `/v1`, which stays untouched. Remove the domains that the new version drops. For a domain
that changes, write a module that holds what differs, such as `src/users_v2.rs` with its folder. Here, version 2 says
`status` in place of `active`:

```rust
// src/users_v2/response.rs
use crate::users::User;

/// The JSON of a user in version 2.
#[derive(Debug, Serialize, JsonSchema)]
pub(crate) struct UserResponse {
    id: i64,
    email: String,
    name: String,
    status: Status,
}

/// Whether a user may sign in.
#[derive(Debug, Serialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
enum Status {
    Active,
    Inactive,
}

impl From<User> for UserResponse {
    fn from(stored: User) -> Self {
        let status = if stored.active { Status::Active } else { Status::Inactive };

        Self { id: stored.id, email: stored.email, name: stored.name, status }
    }
}
```

Its handlers call the service of the first version:

```rust
// src/users_v2/handlers.rs
use super::response::UserResponse;
use crate::users::UserService;

/// Shows a user.
pub(crate) async fn show(State(service): State<UserService>, Path(id): Path<i64>) -> Result<Resource<UserResponse>> {
    Ok(Resource(service.find(id).await?.into()))
}
```

And its routes are those of the second version:

```rust
// src/users_v2/routes.rs

/// The routes of the users in version 2.
pub(crate) fn routes(app: &App) -> Routes {
    Routes::new([get("/users/{id}", handlers::show).summary("Show a user")]).with_state(UserService::new(app.storage()))
}
```

Declare the module in `src/lib.rs`, and list `users_v2::routes` in the second version, in place of `users::routes`. The
service, the model and the table stay shared.

## The `Accept-Version` header

A client may also call a path without its prefix and choose the version with the `Accept-Version` header:

```bash
# served by /v1/users/1
curl http://localhost:8000/users/1 -H 'Accept-Version: 1'
```

## Deprecating a version

When a version is about to go away, announce it with the `version deprecate` command:

```bash
orbel version deprecate --sunset=2027-07-01 1
```

The command adds a line to `src/bootstrap/routes.rs`, with the day of today and the day the version stops answering:

```rust
.deprecate(1, "2026-12-23", Some("2027-07-01"))
```

Every response of a route of `/v1` then carries the `Deprecation` header (RFC 9745) and the `Sunset` header (RFC 8594),
so clients see the dates before the version goes away. To tell them what to do, link the page that explains the change,
after that line:

```rust
.deprecation_link(1, "https://example.com/changes/v2")
```

The responses then carry it in a `Link` header. The headers are an announcement: on the last day, remove the lines of
the version yourself.
