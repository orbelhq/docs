# Command line

## Introduction

`orbel` is the command line of Orbel. You install it once on your machine: outside a project it creates new
projects, and inside a project it runs the commands of that project. Without it, `cargo orbel` takes the same
arguments inside a project. To see every command available, use `list`:

```bash
orbel list
```

Every command accepts the `--json` option, anywhere among its arguments. It then prints a single JSON document, which
tools and AI agents read without parsing text:

```bash
orbel routes --json
```

A command exits with `0` when it succeeds, `1` when it fails and `2` when it is not written well.

## Available commands

### Running the project

| Command | What it does |
| --- | --- |
| `orbel new my-api --lang=rust` | Create a project |
| `orbel serve` | Serve the API on `http://127.0.0.1:8000` (`HOST`, `PORT`) |
| `orbel up` | Build and start the API with Docker, in the background |
| `orbel down`, `orbel logs` | Stop the services, follow their logs |
| `orbel about` | Versions, environment, debug, database and number of routes |
| `orbel check` | Format, strict rules, lint, documentation, tests and audit: the work is done when it passes |
| `orbel self-update` | Update the `orbel` command itself |

### Routes and versions

| Command | What it does |
| --- | --- |
| `orbel routes` | List the routes |
| `orbel openapi` | Print the OpenAPI document, or write it with `--output=file` |
| `orbel version new` | Start the next API version with the domains of the last one, in `src/bootstrap/routes.rs` |
| `orbel version deprecate --sunset=2027-07-01 1` | Announce the end of a version |

### Database and cache

| Command | What it does |
| --- | --- |
| `orbel migrate` | Apply the new migrations |
| `orbel migrate status` | List the migrations, applied or pending |
| `orbel db seed` | Run the seeds that `src/bootstrap/app.rs` names, see [Seeding](./database#seeding) |
| `orbel db reset` | Erase the whole database, then apply the migrations again, on a development machine only |
| `orbel cache clear` | Empty the cache, with the sessions unless they have [another store](./sessions#several-servers) |
| `orbel cache prune` | Delete the expired entries of the cache, idempotency keys and sessions of the database, see [Cache](./cache#deleting-the-expired-entries) |

### Generating code

| Command | What it does |
| --- | --- |
| `orbel make resource Product name:string price:number` | Create a domain, its table, its tests and its place in `src/bootstrap/routes.rs`, see [Your first endpoint](./first-endpoint) |
| `orbel make api openapi.json` | Create the domains of an OpenAPI document, see [Design first](./openapi#design-first) |
| `orbel make migration add_stock_to_products` | Create the next SQL file of `src/database/migrations` |
| `orbel make migration idempotency` | Create the table of the [idempotent routes](./idempotency) |
| `orbel make seed orders` | Create a seed in `src/database/seeds`, and add it to `src/lib.rs` and `src/bootstrap/app.rs` |

The code of a new domain passes `orbel check` without a change.

### AI agents

| Command | What it does |
| --- | --- |
| `orbel mcp` | Start the development MCP server |
| `orbel ai install` | Copy the skills to the folders that AI agents read |

## Checking your work

`orbel check` runs its seven steps in this order. Every step runs, even after a failure, so one run shows all there is
to fix:

| Step | What it runs |
| --- | --- |
| `format` | rustfmt. `cargo fmt --all` corrects the files |
| `strict` | The limits of Orbel, and the [role of each file](./structure#the-role-of-each-file) |
| `lint` | Clippy, where every warning is an error |
| `docs` | `cargo doc`: a public item without its comment fails |
| `test` | The [tests](./testing), which must run every line |
| `examples` | The examples in the comments of your code |
| `audit` | `cargo audit`, for the known security flaws of your crates |

For a quick answer while you write, `cargo xtask fast` runs the first three.

> [!NOTE]
> `orbel check` needs `cargo-llvm-cov` 0.9.4 and `cargo-audit` 0.23.0 on your machine, see
> [Installation](./installation#checking-your-work).

## Writing commands

A command of your own is a program of `src/bin/`. It loads the configuration, builds the application, then calls the
service of a domain. This one deactivates a user. The domains are private to the library of the project, so the work is
a function of `src/commands.rs`:

```rust
//! The commands of this project.

use orbel::{App, StoreError};

use crate::users::UserService;

/// Deactivates a user, for `cargo run --bin deactivate 3`.
///
/// # Errors
///
/// When the user is unknown, or already inactive.
pub async fn deactivate(app: &App, id: i64) -> Result<(), StoreError> {
    UserService::new(app.storage()).deactivate(id).await.map(drop)
}
```

Export it in `src/lib.rs`:

```rust
mod commands;

pub use commands::deactivate;
```

Then `src/bin/deactivate.rs` reads the arguments and calls it:

```rust
//! Deactivates a user: `cargo run --bin deactivate 3`.

use std::env;
use std::error::Error;
use std::path::Path;

use orbel::Config;

#[tokio::main]
async fn main() -> Result<(), Box<dyn Error + Send + Sync>> {
    let id = env::args().nth(1).ok_or("Give the id of a user.")?.parse()?;
    let app = app::api(Config::load(Path::new(".env"))?);

    Ok(app::deactivate(&app, id).await?)
}
```

A program that ends with an error writes it and exits with `1`.
