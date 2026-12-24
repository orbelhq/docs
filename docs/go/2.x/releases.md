# Releases and upgrades

## Versioning scheme

Orbel follows Semantic Versioning. The core (`github.com/orbelhq/go-framework/v2`) and the skeleton
([orbelhq/go](https://github.com/orbelhq/go)) share the same major and minor numbers: the skeleton 2.1 requires the
core v2.1.

| Change | Example | What it holds |
| --- | --- | --- |
| Patch | `2.0.1` | Bug and security fixes only |
| Minor | `2.1.0` | New features, never a break |
| Major | `3.0.0` | Breaking changes, in a new module path `github.com/orbelhq/go-framework/v3` |

No exported name, signature or behavior of a minor or patch release breaks code that compiles against an earlier 2.x,
except what this guide calls experimental. Packages under `internal/` are not part of the API.

A deprecated name keeps working until the next major version. Its doc comment has a paragraph that starts with
`Deprecated:`, which gopls and pkg.go.dev show.

## Support policy

| Version | Go | Bug fixes until | Security fixes until |
| --- | --- | --- | --- |
| 2.x | 1.26.12 or later | 2028-06-23 | 2028-12-23 |
| 1.x | 1.26.12 or later | 2028-06-21 | 2028-12-21 |

The 0.x versions are no longer supported.

## Upgrading within 2.x

Update the module, then run `orbel check`:

```bash
go get github.com/orbelhq/go-framework/v2@latest
```

From 2.4, three limits may concern a project:

- A [standard handler](./routing#standard-handlers) reads a body of 1 MiB at most, even inside a larger
  `http.MaxBytesReader` of its own: raise it with `MaxBody`.
- A request answers `503` [2 seconds before `WRITE_TIMEOUT`](./configuration#timeouts), 58 seconds by default, and its
  context ends.
- PostgreSQL stops a statement of more than 30 seconds, and MySQL a `SELECT`: [`DATABASE_TIMEOUT`](./database#slow-statements)
  changes it.

From 2.1, an error listed twice in `app.Problems` stops the start, and a JSON body in another charset than UTF-8 answers
`415`.

## Upgrading from 1.x

2.0 changes how an application is written, and the names of 1.x have no alias. Start a new project from the skeleton of
2.0, then move your domains into it one by one: `orbel make resource` writes a domain to compare with, and `orbel check`
names what is left behind.

The JSON that your clients read keeps its shape, `{"data": ...}` and `{"data": [...], "meta": {...}}`, but a value
already taken answers `422` with its field instead of `409`.

| In 1.x | In 2.x |
| --- | --- |
| `github.com/orbelhq/go-framework` | `github.com/orbelhq/go-framework/v2`, in `go.mod` and in every import |
| Four layers and a façade in each domain | [One flat package](./structure#the-role-of-each-file), a file per role, or [layers](./layers) for a rich domain |
| `routes/api.go`, `API(cfg) (*orbel.App, error)` | [`bootstrap/app.go` and `bootstrap/routes.go`](./structure#the-bootstrap-directory), `API(app)` |
| `orbel.Get(r, "/users/{id}", h.Show)` | [`orbel.Get("/users/{id:int}", h.Show)`](./routing), a value of a list |
| `r.ID()`, `r.Int("id")` | A field of the [params](./validation#writing-the-params) with a `path` tag |
| `orbel.Created(r.Location(user.ID), body)` | [`orbel.Created[Response]{Body: body}`](./responses#status-codes) |
| `r.CheckPrecondition(current)` | `.Precondition()` on the route, and a [check](./http#concurrent-changes-with-if-match) given to the table |
| JSON files, `STORAGE_DRIVER` | [SQLite by default](./database), `DATABASE_URL` |
| The rules `unique=users` and `exists=products` | [`store:"unique"`](./tables#unique-fields) on the model, a [read](./validation#values-of-another-resource) in the service |
| `app.Throttle("api", 60, time.Minute)` | [`app.Throttle(60, time.Minute)`](./rate-limiting) |
| `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` | [`RateLimit-Policy` and `RateLimit`](./rate-limiting#the-responses) |
| `app.Sessions().Start(ctx, data)` | [`app.Sessions().Start(ctx, account, data)`](./sessions#starting-a-session): a session names its account |
| `app.Upload(file, "avatars")` | [`app.Uploads().Store(file, "avatars")`](./uploads#storing-files) |

The rows of the JSON files are not copied: write a migration for each table, then load the rows that you keep. The
sessions of 1.x are not read either: each client signs in again once.

The [upgrade guide](https://github.com/orbelhq/go-framework/blob/2.x/UPGRADE.md) shows each change with the code before
and after. Every change of every release is listed in the
[changelog](https://github.com/orbelhq/go-framework/blob/2.x/CHANGELOG.md).
