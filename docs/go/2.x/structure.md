# Directory structure

## Introduction

A new Orbel project gives you a structure organised by business domain. `internal/` holds your domains and nothing else,
and starts empty. Each domain is one flat package, and every file in it is named after its role, so you, your team and
AI agents always know where a piece of code goes.

## The root directory

| Path | What it holds |
| --- | --- |
| `bootstrap/` | What [every domain shares](#the-bootstrap-directory), and the list of the domains |
| `internal/` | Your domains, a package each |
| `database/migrations/` | The tables, one `.sql` file per change |
| `database/seeds/` | Fake rows to load in development |
| `tests/feature/`, `tests/unit/` | The tests that call the API without a server, a folder per domain, and those of the rules of a domain |
| `cmd/api/`, `cmd/orbel/` | The program of the API, and the command line of the project |
| `.env` | The [configuration](./configuration) of your machine |
| `storage/` | The SQLite database, the cache and the uploads |
| `Dockerfile`, `compose.yaml` | The [Docker](./docker) image and environment |
| `AGENTS.md`, `.ai/skills/`, `.mcp.json` | Instructions and tools for [AI coding agents](./ai-agents) |

There is no `config/` folder. What changes from one server to another is in `.env`, and what does not is code.
`orbel check` refuses a Go package anywhere else than in `bootstrap/`, `cmd/`, `database/`, `internal/` and `tests/`.

## The `bootstrap` directory

The `bootstrap` package holds the plumbing of the API. `app.go` says what every domain shares:

```go
// API declares the API: the middlewares, the first one outermost, the seeds, then the routes.
func API(app *orbel.App) {
	// Each client, by IP address, makes 60 requests a minute at most: 429 with Retry-After beyond.
	app.Use(app.Throttle(60, time.Minute))
	app.Seeds(seeds.Users)
	routes(app)
}
```

`routes.go` lists the domains of each version:

```go
// routes lists the domains of each version, served under /v1, that orbel make resource adds.
func routes(app *orbel.App) {
	app.Version(1, users.Routes(app))
}
```

| Path | Holds |
| --- | --- |
| `bootstrap/app.go` | The [middleware](./middleware), the [limit](./rate-limiting) of each client, the driver of the [database](./database), the [seeds](./database#seeding) |
| `bootstrap/routes.go` | The domains of each [version](./routing#the-routes-file) |
| `bootstrap/middleware/` | The middleware of your project, when it has some |

## The `internal` directory

The `internal` directory holds one package per business domain, such as `internal/users`. A package is plural, and the
name of a file is its role:

```text
internal/users/
├── routes.go       the list of its endpoints
├── handler.go      what answers each endpoint
├── params.go       what a client sends, a struct per route
├── response.go     the JSON of a user, the public contract
├── service.go      the use cases, on the table of the users
└── user.go         the model: what is stored, and its business rules
```

`orbel make resource` and `orbel make api` write these files. A domain may add a file of its own beside them, such as
an enum, a query or the client of another API, `internal/orders/payments.go`.

### The role of each file

A request goes down one path: the routes name the handler, the handler calls the service, and the service reads and
writes the model. HTTP stays in the handler and SQL stays in the service, so a business rule can be read, tested and
called without either.

`orbel check` holds each file to its role, and names the line that leaves it:

| File | Holds | Never uses |
| --- | --- | --- |
| `routes.go` | `Routes`, the list of its endpoints | `net/http`, SQL; it only gives the storage to the service |
| `handler.go` | `Handler`, what answers each endpoint | The storage, the `*orbel.App` |
| `params.go` | The input, with its rules | HTTP, the storage, any other role |
| `response.go` | `Response`, the public JSON | HTTP, SQL, the service |
| `service.go` | `Service`, the use cases | HTTP, the response |
| `user.go` | What is stored, and its business rules | HTTP, the storage, any other role |

Only the service, and a file of queries that it calls, such as `search.go`, hold a table. No other file holds one, even
one that the service gives: it asks the service for the model. A library that reaches a database, such as `pgx`, has no
place either where the tables have none, and `bootstrap/` only imports the driver as `_`.

The package already says the domain, so a name never repeats it: `users.Service`, `users.CreateParams`, `users.User`.
The same names run through the whole project:

| Element | Name | Example |
| --- | --- | --- |
| Package | Plural | `internal/users` |
| Model | Singular | `users.User` |
| Service, handler, response, routes | The role | `users.Service`, `users.Handler` |
| Params | Verb + `Params` | `users.CreateParams`, `users.ListParams` |
| Table | Plural, snake_case | `users`, `order_lines` |
| Route | Plural, kebab-case | `/v1/users/{id:int}`, `/v1/order-lines` |
| JSON field | snake_case | `created_at` |

### When a domain grows

Start flat. When the rules of a domain weigh more than its storage, it may hold four packages instead, `domain`,
`application`, `infrastructure` and `http`: see [Domains in layers](./layers). Both forms live side by side in one
project.

## Several domains

A domain talks to another one through its service, with its params and its model, never through its table. There is no
container: each value is built where it is used, by a call that you can read. The service of the orders takes that of
the products in its constructor:

```go
// NewService places the orders of the storage, on the stock of the products.
func NewService(storage *store.Storage, products *products.Service) *Service {
	return &Service{table: store.NewTable[Order](storage), storage: storage, products: products}
}
```

The `Routes` of the orders builds both:

```go
handler := NewHandler(NewService(app.Storage(), products.NewService(app.Storage())))
```

`orbel check` refuses a domain that uses the handler, the response or the routes of another one, and Go refuses two
domains that import each other.

## One process, many requests

The API is one program that answers many requests at once. The handlers and the services are built once, when it starts,
and every request shares them, so they never keep the data of a request. `orbel check` refuses a method that writes to a
field of its handler, of its service or of its use case. Everything a request needs reaches your code through its
arguments, starting with the context.

`orbel.Serve` runs the API until the program gets an interrupt or a `SIGTERM`. It then lets the requests in flight finish, for
`SHUTDOWN_TIMEOUT` seconds at most, and closes the database. Every hour, a running API deletes the expired entries of
its cache and the expired idempotency keys.
