# Directory structure

## Introduction

A new Orbel project gives you a structure that fits a JSON API of any size. Each business domain is a module of
two packages, and other code reaches it only through its façade, so you, your team and AI agents always know where
a piece of code goes.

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
│   └── users/               # application layer: model, params, Service, seed
│       └── usersapi/        # interface layer: handlers, Response, HTTP tests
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

Each domain is a module of two packages. Its `Service` is the façade that the rest of the code calls:

| Layer | Package | Holds |
| --- | --- | --- |
| Contract | `routes/` | The routes of each version and domain |
| Interface | `internal/users/usersapi` | `Handler` (the typed handlers), `Response` (the public JSON), `Example`, the HTTP tests |
| Application | `internal/users` | `User` (the model), the params, `Service`, `Seed` |

### The direction of the calls

The interface layer calls the application layer, never the reverse. The application layer never imports
`net/http` nor `orbel`, and golangci-lint refuses the code that does.

### Dependencies between domains

Another domain uses users through `*users.Service`, given to its constructor, such as
`orders.NewService(app.Storage(), customers)`. It never imports `usersapi`, and never reads the table of users.

Every dependency is explicit. `routes/users.go` builds the handler of the domain from its service:

```go
user := usersapi.NewHandler(users.NewService(app.Storage()))
```

The `orbel make resource` command writes a new domain in this layout, see [Resources](./resources).
