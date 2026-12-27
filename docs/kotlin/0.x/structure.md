# Directory structure

## Introduction

A new Orbel project gives you a structure organised by business domain. `src/main/kotlin/` holds your domains, and starts
without any. Each domain is one folder, and every file in it is named after its role, so you, your team and AI agents
always know where a piece of code goes.

## The root directory

| Path | What it holds |
| --- | --- |
| `bootstrap/` | What [every domain shares](#the-bootstrap-directory), and the list of the domains |
| `src/main/kotlin/` | Your domains, a folder each |
| `src/main/kotlin/Main.kt` | The program: it serves the API, or runs a command |
| `database/migrations/` | The tables, one `.sql` file per change |
| `database/seeds/` | Fake rows to load in development |
| `tests/feature/`, `tests/unit/` | The tests that call the API without a server, a folder per domain, and those of the rules of a domain |
| `.env` | The [configuration](./configuration) of your machine |
| `storage/` | The SQLite database and the cache |
| `build.gradle.kts` | The version of Orbel, and the libraries of your project |
| `orbel` | The command of the project, which builds it first |
| `Dockerfile`, `compose.yaml` | The [Docker](./docker) image and environment |
| `AGENTS.md`, `.ai/skills/` | Instructions for [AI coding agents](./ai-agents) |

There is no `config/` folder. What changes from one server to another is in `.env`, and what does not is code.

### Packages

Every source starts with one package, the `group` of `build.gradle.kts`, which is `app` in a new project. The package of
a file is then the one of its folder:

| Folder | Package |
| --- | --- |
| `src/main/kotlin/users/` | `app.users` |
| `bootstrap/` | `app.bootstrap` |
| `database/seeds/` | `app.database.seeds` |

To give your project a name of its own, run the `package` command. It renames the `group`, the sources and the tests:

```bash
orbel package com.acme.shop
```

## The `bootstrap` directory

The `bootstrap` folder holds the plumbing of the API. `App.kt` says what every domain shares:

```kotlin
/** What every domain shares: the middlewares, the first one outermost, and the limit of each client. */
fun createApp(config: Config): OrbelApp =
    OrbelApp(config).apply {
        use(throttle(requests = 60, window = 1.minutes))
    }
```

`Routes.kt` lists the domains of each version:

```kotlin
fun api(config: Config): OrbelApp {
    val app = createApp(config)
    app.version(
        1,
        userRoutes(app),
        productRoutes(app),
    )
    app.seeds(::seedUsers)
    return app
}
```

| Path | Holds |
| --- | --- |
| `bootstrap/App.kt` | The [middleware](./middleware) and the [limit](./rate-limiting) of each client |
| `bootstrap/Routes.kt` | The domains of each [version](./routing#the-routes-file), a line each, then the seeds |
| `bootstrap/middleware/` | The middleware of your project, when it has some |

## The `src/main/kotlin` directory

This directory holds one folder per business domain, such as `users`. A folder is plural, and the name of a file is the
model and its role:

```text
src/main/kotlin/users/
├── UserRoutes.kt       the list of its endpoints
├── UserController.kt   what answers each endpoint
├── UserParams.kt       what a client sends, a class per route
├── UserResponse.kt     the JSON of a user, the public contract
├── UserService.kt      the use cases, on the table of the users
└── User.kt             the model: what is stored, and its business rules
```

`orbel make resource` writes these files. A domain may add a file of its own beside them, such as the client of another
API, `purchases/Payments.kt`.

### The role of each file

A request goes down one path: the routes name the method of the controller, the controller calls the service, and the
service reads and writes the model. HTTP stays in the controller and SQL stays in the service, so a business rule can be
read, tested and called without either.

`orbel check` holds each file to its role, and names the line that leaves it:

| File | Holds | Never uses |
| --- | --- | --- |
| `UserRoutes.kt` | `userRoutes`, the list of its endpoints | The tables |
| `UserController.kt` | What answers each endpoint | The tables, the routes |
| `UserParams.kt` | The input, with its rules | HTTP, the tables, any other role |
| `UserResponse.kt` | The public JSON | HTTP, the tables, the service |
| `UserService.kt` | The use cases, which every other domain goes through | HTTP, the response |
| `User.kt` | What is stored, and its business rules | HTTP, the tables, any other role |

Only the service, and a file of queries that it calls, such as `UserSearch.kt`, open a table. Three rules keep it there:

- What holds a table or the application is private, `private val table`.
- A public function writes the type that it gives, `fun find(id: UserId): User`, and never gives a table.
- `bootstrap/` and the routes only give `app` to the service.

`orbel check` also refuses two domains that use each other.

The same names run through the whole project:

| Element | Name | Example |
| --- | --- | --- |
| Folder | Plural | `users`, `products` |
| Model and its id | Singular | `User`, `UserId` |
| Service, controller, response | Model + role | `UserService`, `UserController`, `UserResponse` |
| Routes | Model + `Routes`, a function | `userRoutes` |
| Params | Verb + model + `Params` | `CreateUserParams`, `ListUsersParams` |
| Table | Plural, snake_case | `users`, `order_lines` |
| Route | Plural, kebab-case | `/v1/users/{id:int}`, `/v1/order-lines` |
| JSON field, column | snake_case, from a camelCase property | `isActive` is `is_active` |

### When a domain grows

Start flat. When the rules of a domain weigh more than its storage, it may hold four folders instead, `domain`,
`application`, `infrastructure` and `interfaces`: see [Domains in layers](./layers). Both forms live side by side in one
project.

## Several domains

A domain talks to another one through its service, with its params and its model, never through its table. There is no
container: each object is built where it is used, by a call that you can read. The service of the purchases takes that of
the products in its constructor:

```kotlin
/** Places the purchases, on the stock of the products. */
class PurchaseService(
    private val app: OrbelApp,
    private val products: ProductService,
) {
    private val table = app.table<Purchase, PurchaseId>("purchases")
}
```

The `purchaseRoutes` function builds both:

```kotlin
val purchases = PurchaseController(PurchaseService(app, ProductService(app)))
```

## One process, many requests

The API is one process that answers many requests at once, each one in a coroutine. The controllers and the services are
built once, when it starts, and every request shares them, so they never keep the data of a request in a `var`.
Everything a request needs reaches your code through its arguments.

What waits is a `suspend` function. These rules keep the API fast:

- Run a library that blocks its thread in `withContext(Dispatchers.IO)`. The tables, the queries and the cache do it
  already.
- Never keep a `CancellationException`. A client that leaves cancels its request, and the transaction in progress rolls
  back. `catch (error: Exception)` in a `suspend` function would catch the cancellation too, so catch the error that you
  expect, such as `IOException`. `orbel check` refuses the rest.
- To read two things at once, start both in a `coroutineScope`. When one fails, the other stops:

```kotlin
coroutineScope {
    val user = async { users.find(id) }
    val rates = async { rates.today() }
    Summary(user.await(), rates.await())
}
```

The API serves until the process gets an interrupt or a `SIGTERM`. It then lets the requests in flight finish, for
`SHUTDOWN_TIMEOUT` seconds at most, and closes the database. Every hour, a running API deletes the expired sessions, the
expired entries of its cache and the expired idempotency keys.
