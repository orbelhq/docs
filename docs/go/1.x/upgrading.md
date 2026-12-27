# Upgrade guide

## Introduction

This page says what to change in your project when you move it to a newer version, the newest first. A version that is
not listed needs nothing but the update of its module. To know what a patch, a minor or a major version may change, see
[Releases](./releases#versioning-scheme).

To move a 1.x project to 2.x, follow [the upgrade guide of 2.x](/go/2.x/upgrading#from-1-x-to-2-0).

## Updating a project

Work on a branch, and update the core:

```bash
go get github.com/orbelhq/go-framework@latest
go mod tidy
```

Read the sections of this page between your version and the new one, the oldest first, then run the checks:

```bash
orbel check
```

Every change of every release, new features included, is in the
[changelog](https://github.com/orbelhq/go-framework/blob/1.x/CHANGELOG.md).

## From 1.1 to 1.2

Most projects have nothing to change in their code. Look at these points:

### The database

- The API keeps at most 25 connections open to its database, where 1.1 had no limit. Raise it with
  `DATABASE_MAX_CONNECTIONS`. A handler must not hold a connection or an open `*sql.Rows` of its own while it calls the
  store.
- The API stops when the database does not answer within 10 seconds of its start: start the database first.
- SQLite now enforces the foreign keys. Deleting a row that another one needs answers `409`, and `ON DELETE CASCADE` and
  `SET NULL` apply. List the rows that already break them:

  ```bash
  sqlite3 storage/database.sqlite "PRAGMA foreign_key_check"
  ```

- During `orbel migrate`, the keys are off on SQLite: a file that deletes a parent row deletes its child rows itself.
- A seed that fails leaves its table as it was. Empty a table with a `unique` field before you seed it again.

### The layers of a domain

`orbel check` holds two more rules:

- The storage stays in `infrastructure`. Move there the code of the other layers that imports `database/sql` or
  `database`, or that calls `store.NewTable`.
- The package `problem` stays in `interfaces`. In the other layers, write a refusal with the package `failure`. The
  responses stay the same:

  ```go
  // Before
  return problem.New(409, "The order is closed.")

  // After
  return failure.Refused("The order is closed.")
  ```

  `failure.NotFound("...")` replaces `problem.New(404, "...")`.

### Validation and cache

- `PATCH {"name": ""}` runs every rule of the field: add `min=1` to each required text of `UpdateParams`.
- An input with `validate` tags inside a list or a map of structs stops the start, as nothing checked them. Remove those
  tags, and check the values in the handler.
- `min` and `max` on an object count its entries.
- A negative `ttl` given to the cache stores a value that has already expired: give `0` to keep a value forever.

### The routes of a domain

`orbel make resource` writes the routes of a new domain in `internal/<domain>/interfaces/routes.go`, and its test in
`tests/feature/<domain>/`. A project with `routes/v1.go` keeps working as it is. To follow the new layout, move the
function of each domain to its `Handler`, then list the domains in `routes/api.go`, with `app.Version(1, v1...)`:

```go
// internal/users/users.go
// Routes declares the routes of the users: routes/api.go lists them in a version.
func Routes(r *orbel.Router, app *orbel.App) {
	interfaces.NewHandler(NewService(app.Storage())).Routes(r)
}

// routes/api.go
// v1 is version 1 of the API, served under /v1: the routes of each domain, one line each.
var v1 = []func(r *orbel.Router, app *orbel.App){
	users.Routes,
}
```

## From 1.0 to 1.1

- `APP_DEBUG=true` counts only when `APP_ENV` is `local`, `development` or `testing`.
- In debug, list in `APP_HOSTS` each name or address other than localhost that you call the API by, such as
  `192.168.1.20,api.test`. An API whose own pages call `/mcp` from a browser needs its host there too.
- A route that takes a JSON body of more than 128 KiB needs `MaxBody(1 << 20)`.
- A JSON table whose file nears 8 MiB moves to a database, with a migration and `STORAGE_DRIVER=database`: a write
  beyond answers `507`.
- For several instances of the API on one database, set `Config.WriteLocker` to locks that they share, so that
  `If-Match` holds between them.
- `orbel check` holds the lint rules itself and no longer reads your `.golangci.yml`. Fix what it now lists in the tests
  and under the `// nolint` comments.
- `orbel make resource` writes the routes of a domain in `routes/<domain>.go`, and adds them to the list `v1Routes` of
  `routes/v1.go`. Give that file the list once:

  ```go
  // V1 is version 1 of the API: every route is served under /v1.
  func V1(r *orbel.Router, app *orbel.App) {
  	for _, domainRoutes := range v1Routes {
  		domainRoutes(r, app)
  	}
  }

  // v1Routes are the routes of each domain of version 1, one line per domain.
  var v1Routes = []func(r *orbel.Router, app *orbel.App){
  	userRoutes,
  }
  ```

## From 0.12 to 1.0

Nothing to change: 1.0 is 0.12 made stable. For an older version, see the
[notes of 0.x](https://github.com/orbelhq/go-framework/blob/1.x/UPGRADE.md#from-011-to-012).
