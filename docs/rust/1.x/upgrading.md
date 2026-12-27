# Upgrade guide

## Introduction

This page says what to change in your project when you move it to a newer version, the newest first. A version that is
not listed needs nothing but the update of its crates. To know what a patch, a minor or a major version may change, see
[Releases](./releases#versioning-scheme).

## Updating a project

A project names the exact version of the three crates, so that the rules never change by surprise. Work on a branch, and
write the new version after each `=` of `Cargo.toml`:

```toml
orbel = { version = "=1.7.0", features = ["docs"] }
orbel-check = "=1.7.0"
orbel-console = { version = "=1.7.0", features = ["mcp"] }
```

Update the crates:

```bash
cargo update -p orbel -p orbel-check -p orbel-console
```

Read the sections of this page between your version and the new one, then run the checks, which name most of the lines
to change:

```bash
orbel check
```

Go through several versions at once if you like: do the sections in order, the oldest first. Every change of every
release, new features included, is in the [changelog](https://github.com/orbelhq/rust-framework/blob/1.x/CHANGELOG.md).

## From 1.6 to 1.7

1.7 requires Rust 1.98 or later. Write the new version in three places:

| File | What to write |
| --- | --- |
| `rust-toolchain.toml` | `1.98.1` |
| Each `Cargo.toml` | `rust-version = "1.98"` |
| `Dockerfile` | The image `rust:1.98.1-slim-trixie`, with its digest |

`rustup` installs it at the next command.

Clippy now refuses the `async` of a method of a trait that awaits nothing, such as an extractor that only reads a
header. Give its answer ready, with `std::future::ready`:

```rust
fn from_request_parts(parts: &mut Parts, _: &S) -> impl Future<Output = Result<Self, Problem>> {
    ready(Ok(Self(parts.headers.get("accept-language").cloned())))
}
```

## From 1.5 to 1.6

The API runs as before, but `orbel check` names each line that reaches the storage from a file that has none:

| What it finds | What to do |
| --- | --- |
| A query in a handler, a job, a route or `src/bootstrap/` | Move it to a method of the service, or to the adapter in a domain with layers |
| A query beside its model | Give it a file of its own, such as `src/users/rows.rs`, which the service uses |
| A service that gives its `Table` or its pool | Answer the model, with a method for each need |
| A handler of the layer `http` that calls a port | Call a use case of `application` |
| A middleware that reads a table | Give the reading a file of its own in `src/`, which `src/bootstrap/app.rs` builds with the storage |

`routes.rs` and the jobs still give the storage to the service, `UserService::new(app.storage())`, and so does
`module.rs` to an adapter. The files that may use a table are listed in [the role of each
file](./structure#the-role-of-each-file).

## From 1.5.0 to 1.5.1

On MySQL, a write of a table answers `503` when it runs for 5 seconds more than
[`DATABASE_TIMEOUT`](./database#slow-statements). Raise it if one of yours needs longer.

## From 1.4 to 1.5

- Name the columns of each model, but the id, under its `TABLE`, so that a migration can
  [add one while the API runs](./tables#naming-the-columns):

  ```rust
  const COLUMNS: &'static [&'static str] = &["email", "active"];
  ```

- When a counter of the [rate limits](./rate-limiting) is shared, add its limit to the checks of `GET /ready`, with
  `app.checks(move || login.clone().check())`. An API does not start while one of its checks fails.

## From 1.1 to 1.2

- PostgreSQL stops a statement of more than 30 seconds, and MySQL a `SELECT`. Set
  [`DATABASE_TIMEOUT`](./database#slow-statements) for a slower route, or `0` for no limit.
- Behind a PgBouncer, set `DATABASE_TIMEOUT=0` and give the limit to the role in PostgreSQL, before you upgrade.
- A handler that reads the body from the `Request` is held to the limit of its route, 128 KiB. Raise it with
  `.max_body(20 << 20)`.
- After slow statements or a broken network, the API may hold up to twice `DATABASE_MAX_CONNECTIONS` in the server, for
  the time of `DATABASE_TIMEOUT`. Keep that many under its `max_connections`.

## From 0.x to 1.0

The 0.x versions were previews. From `0.1.0-alpha.10`, there is nothing to change in the code: update the crates.

From `0.1.0-alpha.6` to `alpha.9`, the changes are small, and the
[notes of each version](https://github.com/orbelhq/rust-framework/blob/1.x/UPGRADE.md) list them.

Before `0.1.0-alpha.6`, an application was written another way. Create a new project beside the old one, then move your
domains into it one by one:

1. Run `orbel new shop --lang=rust`, see [Installation](./installation).
2. For each domain, run `orbel make resource`, and carry over your params, your rules and your answers. A domain is now
   [one flat folder](./structure#the-role-of-each-file), with a table in its service.
3. Write a [migration](./database#writing-migrations) for each table that lived in a JSON file of `storage/data`: the
   storage is always a SQL database, whose address is `DATABASE_URL`.
4. Run `orbel check` after each domain. It names what is left behind.

Your clients see three changes:

- A value already taken answers `422` with its field instead of `409`.
- An `If-Match` on a write whose handler takes no `Precondition` answers
  [`412`](./http#concurrent-changes-with-if-match).
- `RateLimit-Policy` and `RateLimit` replace the [three former headers](./rate-limiting) of the limits.
