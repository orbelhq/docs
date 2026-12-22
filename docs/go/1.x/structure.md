# Directory structure

## Introduction

A new Orbel project gives you a structure organised by business domain. Each domain is a module with a façade and
four layers, and other code reaches it only through its façade, so you, your team and AI agents always know where a
piece of code goes.

## The root directory

```text
my-api/
├── cmd/
│   ├── api/main.go          # serves the API: go build -o api ./cmd/api
│   └── orbel/main.go        # the project command: go run ./cmd/orbel
├── routes/
│   ├── api.go               # the app: middlewares, versions, seeds
│   ├── v1.go                # version 1: one line per domain
│   └── users.go             # the routes of users: one line per route
├── internal/
│   └── users/
│       ├── users.go         # the façade: what other code may use
│       ├── interfaces/      # handlers, Response, HTTP tests
│       ├── application/     # Service (the use cases), params, seed
│       ├── domain/          # User, the model
│       └── infrastructure/  # the table of users
├── database/migrations/     # .sql files applied by orbel migrate
├── storage/                 # JSON tables, cache and uploads
├── .ai/skills/              # recipes for coding agents
├── AGENTS.md                # the rules, for agents and humans
├── .golangci.yml            # the limits checked by orbel check
├── .env.example
├── Dockerfile
└── compose.yaml
```

## The layers of a domain

Each domain is a façade and four layers, one package each. `orbel make resource` writes this layout:

| Layer | Package | Holds |
| --- | --- | --- |
| Contract | `routes/` | The routes of each version and domain |
| Façade | `internal/users` | `NewHandler`, `NewService`, `Seed`, and the names that other code uses, such as `users.User` |
| Interface | `internal/users/interfaces` | `Handler` (the typed handlers), `Response` (the public JSON), `Example`, the HTTP tests |
| Application | `internal/users/application` | `Service` (the use cases), the params, `Seed` |
| Domain | `internal/users/domain` | `User`, the model |
| Infrastructure | `internal/users/infrastructure` | `NewTable`, the table of users |

### The direction of the calls

The interface layer calls the application layer, which uses the table that the façade gives it. Each layer may use the
domain layer, which uses no other. `orbel check` refuses an import against this order, and `net/http` or `orbel` in
the application, domain and infrastructure layers.

### Dependencies between domains

Another domain uses users through `*users.Service`, given to its constructor, such as
`orders.NewService(app.Storage(), customers)`. It never imports a layer of users, which
`orbel check` refuses, and never reads the table of users.

Every dependency is explicit. `routes/users.go` builds the handler of the domain from the storage:

```go
user := users.NewHandler(app.Storage())
```

The `orbel make resource` command writes a new domain in this layout, see [Resources](./resources).
