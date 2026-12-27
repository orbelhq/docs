# Upgrade guide

## Introduction

This page says what to change in your project when you move it to a newer version, the newest first. A version that is
not listed needs nothing but the update of its module. To know what a patch, a minor or a major version may change, see
[Releases](./releases#versioning-scheme).

## Updating a project

Within 2.x, an update never breaks code that compiles. Work on a branch, then update the core:

```bash
go get github.com/orbelhq/go-framework/v2@latest
go mod tidy
```

Read the sections of this page between your version and the new one, then run the checks of your project:

```bash
orbel check
```

The files of the skeleton, such as `Dockerfile`, `compose.yaml` and `AGENTS.md`, belong to your project, so `go get`
does not touch them. Compare them with those of a new project when you want what changed there.

Go through several versions at once if you like: do the sections in order, the oldest first. Every change of every
release, new features included, is in the [changelog](https://github.com/orbelhq/go-framework/blob/2.x/CHANGELOG.md).

## From 2.10 to 2.11

Nothing to change. With SQLite, if the project writes on `app.DB()` itself, put each of those writes
[in its turn](./database#writes-of-sqlite-in-order).

## From 2.9 to 2.10

The API runs as before, but `orbel check` refuses more code. Each error names the line and where its code goes:

| What it finds | What to do |
| --- | --- |
| `store.NewTable(app.Storage())` or `app.DB().QueryContext(...)` in `routes.go`, `module.go`, `jobs.go` or `bootstrap/` | Move it to the service, or to an adapter of `infrastructure`, that receives the `*store.Storage` |
| A handler that holds the `*orbel.App`, or that reads a table through its service | Write a method of the service that answers the model |
| A file of queries, such as `search.go`, used by the routes or the handler | Call it from the service |
| The query of another domain | Call the service of that domain |
| An adapter that `module.go` gives to `http`, or a port that `http` calls | Write the use case between them |
| An adapter whose constructor gives another type than its own or its port, such as `any` | Give its own type |

The files that may hold a table are listed in [the role of each file](./structure#the-role-of-each-file).

## From 2.7 to 2.8

Only code that calls `Raw` on a `*sql.Conn` of PostgreSQL or MySQL changes, for the `COPY` of pgx for example. It asks
`database.DriverConn` for the [connection of the driver](./database#using-the-driver):

```go
// Before
connection := driverConn.(*stdlib.Conn)

// After
connection := database.DriverConn(driverConn).(*stdlib.Conn)
```

## From 2.4 to 2.5

Three limits may concern a project:

- A [standard handler](./routing#standard-handlers) reads a body of 1 MiB at most, even inside a larger
  `http.MaxBytesReader` of its own. Raise it with `app.Handle("POST", "/hooks", hook).MaxBody(10 << 20)`.
- A request answers `503` [2 seconds before `WRITE_TIMEOUT`](./configuration#timeouts), 58 seconds by default, and its
  context ends. Raise `WRITE_TIMEOUT` for a slower route.
- A query of more than 30 seconds is stopped: raise [`DATABASE_TIMEOUT`](./database#slow-statements), or set `0` for no
  limit.

`app.Handle` gives a value, and `database.Open` takes options. Only code that keeps one of them in a variable of its old
type needs the new one.

## From 2.1 to 2.2

The API of the framework does not change, but a request is read more strictly. Of a query key sent twice, the last value
counts, no longer the first one. A number is written as in JSON, and an email address has a domain with a dot.

## From 2.0 to 2.1

- An error listed twice in [`app.Problems`](./responses#naming-a-problem) stops the start: keep one.
- A JSON body in another charset than UTF-8 answers `415`.

## From 1.x to 2.0

2.0 changes how an application is written, and the names of 1.x have no alias. So you do not update a 1.x project in
place: you create a 2.x project, then move your domains into it one by one. Your clients see little of it, and your data
stays.

### Before you start

1.x keeps receiving [bug and security fixes](./releases#support-policy), so you may take your time. Prepare three
things:

- Update the project to the last 1.x, and make its tests pass.
- Save a copy of the database, or of `storage/data` if the project keeps its rows in JSON files.
- List what your clients rely on. The JSON keeps its shape, `{"data": ...}` and `{"data": [...], "meta": {...}}`, and
  [some answers change](#what-your-clients-see).

### Step by step

1. Create a 2.x project beside the old one, see [Installation](./installation):

   ```bash
   orbel new shop-2 --lang=go
   ```

2. Copy the values of the old `.env`. The keys keep their names, and `STORAGE_DRIVER` and `STORAGE_PATH` are gone.
3. Move the [data](#moving-the-data).
4. Move the domains, starting with those that use no other. For each one, `orbel make resource` writes files to compare
   with, then you carry over your [routes](#routes), your [handlers](#handlers), your [input](#input) and your
   [use cases](#services-and-tables).
5. Move the [sessions, the limits and the uploads](#sessions-limits-and-uploads) if the project uses them.
6. Run `orbel check` after each domain. It names what is left behind.
7. Move your tests, and compare the answers of both projects on the same requests before you switch.

The module is `github.com/orbelhq/go-framework/v2`: change the path in every import that you carry over.

### What becomes what

| In 1.x | In 2.x |
| --- | --- |
| Four layers and a façade in each domain | [One flat package](./structure#the-role-of-each-file), a file per role, or [layers](./layers) for a rich domain |
| `interfaces/routes.go` or `routes/users.go` | `routes.go`, `users.Routes(app)` |
| `interfaces/handler.go` | `handler.go` |
| `interfaces/response.go` | `response.go` |
| `application/params.go` | `params.go` |
| `application/service.go` and the façade `users.go` | `service.go`, which the other domains call |
| `infrastructure/table.go` | A [table](./tables) in the service |
| `domain/user.go` | `user.go` |
| `routes/api.go` | [`bootstrap/app.go` and `bootstrap/routes.go`](./structure#the-bootstrap-directory) |
| The package `failure` of 1.2 | The package `domain`: `domain.Refused("...")`, `domain.NotFound("...")` |

### Moving the data

If the project already uses a SQL database, keep it. Copy the files of `database/migrations` to the new project, and
point `DATABASE_URL` to the same database. The table that remembers the applied migrations did not change, so nothing
runs twice:

```bash
orbel migrate   # Nothing to migrate.
```

If it keeps its rows in JSON files, load them once. First write the migration of each table: `orbel make resource`
writes one. Then create the tables with `orbel migrate`, and copy each file of `storage/data` with the `sqlite3`
command, naming the columns of your table:

```bash
sqlite3 storage/database.sqlite "INSERT INTO users (id, email, name)
SELECT key, value ->> 'email', value ->> 'name'
FROM json_each(readfile('../shop/storage/data/users.json'))
WHERE type = 'object'"
```

The rows keep their ids, and the deleted ones are left out. To go to PostgreSQL or MySQL, load the SQLite file first,
then copy it with the tool of your server.

### Routes

`bootstrap/app.go` declares what every domain shares, and `bootstrap/routes.go` lists the domains:

```go
// 1.x, routes/api.go
func API(cfg orbel.Config) (*orbel.App, error) {
	app, err := orbel.New(cfg)
	if err != nil {
		return nil, err
	}

	app.Use(app.Throttle("api", 60, time.Minute))
	app.Version(1, v1...)

	return app, nil
}

// 2.x, bootstrap/app.go
func API(app *orbel.App) {
	app.Use(app.Throttle(60, time.Minute))
	routes(app)
}

// 2.x, bootstrap/routes.go
func routes(app *orbel.App) {
	app.Version(1, users.Routes(app))
}
```

A route is a value of a list, and an integer parameter says so:

```go
// 1.x
orbel.Get(r, "/users/{id}", handler.Get).Summary("Show a user")

// 2.x, in the orbel.Routes that users.Routes(app) returns
orbel.Get("/users/{id:int}", handler.Show).Summary("Show a user"),
```

`r.Group("/admin", ...)` becomes [`orbel.Group("/admin").Use(...).Routes(...)`](./routing#route-groups).

### Handlers

A parameter of the path is a field of the input, and a creation has its own type:

```go
// 1.x
func (h *Handler) Get(r *orbel.Request, _ orbel.None) (Response, error) {
	user, err := h.service.Find(r.Context(), r.ID())

	return NewResponse(user), err
}

// 2.x, with ID int `path:"id"` in ShowParams
func (h *Handler) Show(r *orbel.Request, in ShowParams) (Response, error) {
	user, err := h.service.Find(r.Context(), in.ID)

	return NewResponse(user), err
}

// 2.x: 201 with its Location
func (h *Handler) Create(r *orbel.Request, in CreateParams) (orbel.Created[Response], error) {
	user, err := h.service.Create(r.Context(), in)

	return orbel.Created[Response]{Body: NewResponse(user)}, err
}
```

`r.CheckPrecondition(current)` becomes `.Precondition()` on the route, and a
[check](./http#concurrent-changes-with-if-match) that the service gives to its table.

### Input

A field of the query has a `query` tag and one of the path a `path` tag: `json` names a field of the body only. Two
rules leave the [params](./validation):

| In 1.x | In 2.x |
| --- | --- |
| `unique=users` | [`store:"unique"`](./tables#unique-fields) on the field of the model, with a `UNIQUE` constraint in its migration |
| `exists=products` | A [read in the service](./validation#values-of-another-resource), `products.Find(ctx, id)` |

### Services and tables

The storage is always a SQL database, and the service opens the [table](./tables#opening-a-table) of its model:

```go
// NewService reads and changes the users of the storage.
func NewService(storage *store.Storage) *Service {
	return &Service{table: store.NewTable[User](storage)}
}
```

| In 1.x | In 2.x |
| --- | --- |
| `Table.Lock(ctx, id)`, then a write | [`Table.Change(ctx, id, rule)`](./tables#business-rules), which holds the row while the rule runs |
| `Storage.SQLTx(ctx)` | `Storage.Connection(ctx)`, the transaction of `ctx` or the database |
| `store.ErrConflict` | `*domain.RefusedError` or `*domain.TakenError` |
| `*store.NotFoundError` | `*domain.NotFoundError` |
| `Config.WriteLocker` | Nothing: the database holds the row, whichever instance writes |
| `app.Dialect()` | `app.DB().Dialect` |
| `app.Routes()`, the list of the routes | `app.Endpoints()` |
| `route.Describe().Rules` | `route.Describe().Input`, a JSON Schema |
| `app.AddSeeds(...)`, `seed.Table(ctx, "users", 20, ...)` | [`app.Seeds(...)`, `seeder.Add("users", 20, ...)`](./database#seeding) |

### Sessions, limits and uploads

| In 1.x | In 2.x |
| --- | --- |
| `app.Sessions().Start(ctx, data)` | [`app.Sessions().Start(ctx, account, data)`](./sessions#starting-a-session): a session names its account |
| `cfg.SessionStore = store` | [`app.SessionStore(store)`](./sessions#several-servers) |
| `Delete(ctx, key) error` of a session store | `Delete(ctx, key) (bool, error)`, true when the key was there |
| `app.Throttle("api", 60, time.Minute)` | [`app.Throttle(60, time.Minute)`](./rate-limiting) |
| `app.Upload(file, "avatars")` | [`app.Uploads().Store(file, "avatars")`](./uploads#storing-files) |
| `cache.Remember(ctx, c, "users", time.Hour, count)` | `cache.Remember(ctx, c, cache.Entry{Key: "users", TTL: time.Hour}, count)` |

### Tests and commands

`orbeltest.New(t, bootstrap.API)` gives each test an empty database, with the migrations applied. On PostgreSQL or
MySQL, the tests use a [database of their own](./testing#the-database-of-the-tests), and none calls `t.Parallel()`.

A script that reads `orbel make` or `orbel version` with `--json` reads `files` and `next`, in place of `created` and
`updated`.

### What your clients see

- A value already taken answers `422` with its field instead of `409`.
- A write that receives `If-Match` and does not check it answers [`412`](./http#concurrent-changes-with-if-match).
- `RateLimit-Limit`, `RateLimit-Remaining` and `RateLimit-Reset` become
  [`RateLimit-Policy` and `RateLimit`](./rate-limiting#the-responses).
- A problem has an `instance`, which names the request.
- A `PATCH` sent as `application/merge-patch+json` is sent as `application/json`.
- The sessions of 1.x are not read: each client signs in again once.

## Getting ready for 3.0

3.0 is not released. Two habits already make that upgrade shorter:

- Keep what a method of a route returns, as a chain does. In 3.0, each method gives a changed copy:

  ```go
  route := orbel.Get("/users", users.List)
  route = route.Summary("List the users")
  ```

- Do not implement `database.Dialect` in a project: it is reserved for the databases of the core. Receiving one and
  calling its methods stays as it is.
