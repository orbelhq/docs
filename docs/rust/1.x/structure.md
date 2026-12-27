# Directory structure

## Introduction

A new Orbel project gives you a structure organised by business domain. `src/` holds your domains, and starts without
any. Each domain is one module, and every file in it is named after its role, so you, your team and AI agents always
know where a piece of code goes.

## The root directory

| Path | What it holds |
| --- | --- |
| `src/bootstrap/` | What [every domain shares](#the-bootstrap-directory), and the list of the domains |
| `src/<domain>.rs`, `src/<domain>/` | Your domains, a module each |
| `src/database/migrations/` | The tables, one `.sql` file per change |
| `src/database/seeds/` | Fake rows to load in development |
| `src/lib.rs` | The list of the modules of the project |
| `src/main.rs`, `src/bin/orbel.rs` | The program of the API, and the command line of the project |
| `tests/feature/` | The tests that call the API without a server, a file per domain |
| `xtask/` | The program that runs the [checks](./command-line#checking-your-work) |
| `.env` | The [configuration](./configuration) of your machine |
| `storage/` | The SQLite database, the cache and the uploads |
| `Dockerfile`, `compose.yaml` | The [Docker](./docker) image and environment |
| `AGENTS.md`, `.ai/skills/`, `.mcp.json` | Instructions and tools for [AI coding agents](./ai-agents) |

There is no `config/` folder. What changes from one server to another is in `.env`, and what does not is code.

## The `bootstrap` directory

The module `bootstrap` holds the plumbing of the API. `app.rs` says what every domain shares:

```rust
/// What every domain shares: the middlewares, the first one outermost, the migrations and the seeds.
pub(super) fn app(config: Config) -> App {
    App::new(config)
        // Each client, by its IP address, makes 60 requests a minute at most: 429 with Retry-After beyond.
        .layer(Throttle::new(60, Duration::from_mins(1)))
        .migrations(sqlx::migrate!("src/database/migrations"))
        .seeds(seeds::users)
}
```

`routes.rs` lists the domains of each version:

```rust
/// The API: the domains of each version, served under `/v1`, that `orbel make resource` adds.
#[must_use]
pub fn api(config: Config) -> App {
    app(config).version(1, users::routes)
}
```

| Path | Holds |
| --- | --- |
| `src/bootstrap/app.rs` | The [middleware](./middleware), the [limit](./rate-limiting) of each client, the migrations and the [seeds](./database#seeding) of the [database](./database) |
| `src/bootstrap/routes.rs` | The domains of each [version](./routing#the-routes-file) |
| `src/bootstrap/<name>.rs` | A [middleware](./middleware) of your project, when it has some |

## The `src` directory

The `src` directory holds one module per business domain, such as `src/users`. A module is plural, and the name of a
file is its role:

```text
src/users.rs        the files of the domain, and what the other domains use of it
src/users/
├── routes.rs       the list of its endpoints
├── handlers.rs     what answers each endpoint
├── params.rs       what a client sends, a struct per route
├── response.rs     the JSON of a user, the public contract
├── service.rs      the use cases, on the table of the users
└── user.rs         the model: what is stored, and its business rules
```

`orbel make resource` and `orbel make api` write these files. A domain may add a file of its own beside them, such as
the client of another API, `src/orders/payments.rs`.

### The role of each file

A request goes down one path: the routes name the handler, the handler calls the service, and the service reads and
writes the model. HTTP stays in the handlers and SQL stays in the service, so a business rule can be read, tested and
called without either.

`orbel check` holds each file to its role, and names the line that leaves it:

| File | Holds | Never uses |
| --- | --- | --- |
| `routes.rs` | `routes`, the list of its endpoints | The storage, but to give it to the service |
| `handlers.rs` | A function per endpoint, which answers it | The storage |
| `params.rs` | The input, with its rules | HTTP, the storage, any other role |
| `response.rs` | `UserResponse`, the public JSON | HTTP, the storage, the service |
| `service.rs` | `UserService`, the use cases | HTTP, the response |
| `user.rs` | What is stored, and its business rules | HTTP, the storage, any other role |

Only the service, and a file of queries that it calls, such as `src/users/rows.rs`, use a table. The service gives
neither its table nor its pool: it answers the model, with a method for each need. A middleware reads no table either.

The same names run through the whole project:

| Element | Name | Example |
| --- | --- | --- |
| Module | Plural, snake_case | `src/users`, `src/order_lines` |
| Model | Singular | `User` |
| Service, response | Model + role | `UserService`, `UserResponse` |
| Routes, handlers | What they do | `users::routes`, `handlers::show` |
| Params | Verb + `Params` | `CreateParams`, `ListParams` |
| Table | Plural, snake_case | `users`, `order_lines` |
| Route | Plural, kebab-case | `/v1/users/{id}`, `/v1/order-lines` |
| JSON field | snake_case | `created_at` |

### What a domain shows

The file beside the folder, `src/users.rs`, declares the files of the domain. It exports what the rest of the project
uses, and Rust keeps everything else private:

```rust
//! The users.

mod handlers;
mod params;
mod response;
mod routes;
mod service;
mod user;

pub(crate) use params::CreateParams;
pub(crate) use routes::routes;
pub(crate) use service::UserService;
pub(crate) use user::User;
```

### When a domain grows

Start flat. When the rules of a domain weigh more than its storage, it may hold four modules instead, `domain`,
`application`, `infrastructure` and `http`: see [Domains in layers](./layers). Both forms live side by side in one
project.

## Several domains

A domain talks to another one through its service, with its params and its model, never through its table. There is no
container: each value is built where it is used, by a call that you can read. The statistics hold the service of the
orders:

```rust
impl StatsService {
    pub(crate) fn new(storage: &Storage, cache: Cache) -> Self {
        Self { cache, orders: OrderService::new(storage) }
    }
}
```

The `routes` of the statistics build the service, and give it to the handlers:

```rust
.with_state(StatsService::new(app.storage(), app.cache()))
```

`orbel check` refuses a domain that uses the handlers or the response of another one.

## One process, many requests

The API is one program that answers many requests at once. The services are built once, when it starts, and every
request gets a clone, which shares the same connections. So a service never keeps the data of a request: everything a
request needs reaches your code through its arguments.

`app::api(config).run()` serves until the program gets an interrupt or a `SIGTERM`. It then lets the requests in flight
finish, for `SHUTDOWN_TIMEOUT` seconds at most, and closes the database. Every hour, a running API deletes the expired
entries of its cache and the expired idempotency keys.
