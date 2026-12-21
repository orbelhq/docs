# Project structure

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

## Two layers per domain

Each domain is a module of two packages. Other code reaches it through its `Service`, its façade.

| Layer | Package | Holds |
| --- | --- | --- |
| Contract | `routes/` | The routes of each version and domain |
| Interface | `internal/users/usersapi` | `Handler` (the typed handlers), `Response` (the public JSON), `Example`, the HTTP tests |
| Application | `internal/users` | `User` (the model), the params, `Service`, `Seed` |

- The interface layer calls the application layer, never the reverse. The application layer never imports
  `net/http` nor `orbel`: golangci-lint refuses it.
- Another domain uses users through `*users.Service`, given to its constructor:
  `orders.NewService(app.Storage(), customers)`. It never imports `usersapi`, nor reads the table of users.
- Dependencies are explicit: `usersapi.NewHandler(users.NewService(app.Storage()))` in `routes/users.go`.

`orbel make resource` writes a new domain in this layout. See [Resources](./resources).
