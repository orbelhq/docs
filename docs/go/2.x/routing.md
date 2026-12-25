# Routing

## Introduction

Every endpoint of an Orbel API is declared in the routes of its domain. A route ties an HTTP method and a path to the
function that answers it. Orbel reads the types of that function to validate requests, to write the OpenAPI document and
to expose the endpoint to AI agents, so an endpoint is described once.

## Basic routing

A route is a value. The routes of a domain are a list, which its `Routes` function gives:

```go
package users

import orbel "github.com/orbelhq/go-framework/v2"

// Routes are the routes of the users: bootstrap/routes.go lists them in a version.
func Routes(app *orbel.App) orbel.Routes {
	handler := NewHandler(NewService(app.Storage()))

	return orbel.Routes{
		orbel.Get("/users", handler.List).Summary("List the users"),
		orbel.Post("/users", handler.Create).Summary("Create a user"),
		orbel.Get("/users/{id:int}", handler.Show).Summary("Show a user"),
	}
}
```

### The routes file

`bootstrap/routes.go` lists the domains that each version serves:

```go
func routes(app *orbel.App) {
	app.Version(1, users.Routes(app), products.Routes(app))
}
```

Every route of a version is served under its prefix, so the `/users` route above answers on `/v1/users`. The
application takes these calls. The ones about the domains go in `bootstrap/routes.go`, and what every domain shares in
`bootstrap/app.go`:

| Call | File | Effect |
| --- | --- | --- |
| `app.Version(1, users.Routes(app), ...)` | `routes.go` | Serves the routes of these domains under `/v1`, see [Versioning](./versioning) |
| `app.Deprecate(1, since, sunset)` | `routes.go` | Announces the end of a version |
| `app.DeprecationLink(1, "https://...")` | `routes.go` | Links the page that explains it |
| `app.Routes(webhooks.Routes(app))` | `routes.go` | Serves routes outside every version, such as the webhook of a provider |
| `app.Seeds(seeds.Users)` | `app.go` | Names the [seeds](./database#seeding) that `orbel db seed` runs, in order |
| `app.Use(...)` | `app.go` | Runs [middleware](./middleware) around every route |
| `app.SessionStore(...)` | `app.go` | Keeps the [sessions](./sessions#several-servers) in a store that several servers share |

### Available methods

Orbel has a function for each HTTP method an API needs:

```go
orbel.Get(path, handler)
orbel.Post(path, handler)
orbel.Put(path, handler)
orbel.Patch(path, handler)
orbel.Delete(path, handler)
```

The handler is a function that takes the request and an [input](./validation), and gives a [response](./responses) or an
error. It is most often a method of the [handler](./handlers) of the domain.

You never declare `HEAD` or `OPTIONS` routes yourself. A `HEAD` request is served by the `GET` route of the same
path, without the body, and Orbel answers `OPTIONS` for every known path.

> [!NOTE]
> The routes are checked when the application starts. A path declared twice, or a `path` field of the input that the
> path does not have with the same type, stops the start with a message that names the route, so the mistake is found
> before the first request.

## Route parameters

A segment wrapped in braces captures a part of the path:

```go
orbel.Get("/users/{id:int}", handler.Show).Summary("Show a user"),
```

The input of the handler receives it in the field with the same name in its `path` tag:

```go
// ShowParams name a user.
type ShowParams struct {
	ID int `path:"id"`
}
```

A parameter has one of three types, and a request whose segment does not match it receives a `404`, before your code
runs:

| Parameter | Matches | Go type of the field |
| --- | --- | --- |
| `{id:int}` | An integer from 0, written without a leading zero | `int` |
| `{key:uuid}` | A UUID | `string` |
| `{slug}` | Any single segment | `string` |

The same types appear in the OpenAPI document, so the clients of your API see them too.

## Describing a route

Each function gives a route. You may chain options on it to complete the contract of the endpoint:

```go
orbel.Patch("/users/{id:int}", handler.Update).Precondition().Summary("Change a user"),
```

| Option | Effect |
| --- | --- |
| `Summary` | What the endpoint does, shown in OpenAPI and to MCP clients |
| `RequireSession` | Answers `401` without a valid [session](./sessions) |
| `Precondition` | Gives [`If-Match`](./http#concurrent-changes-with-if-match) to the handler, which checks it |
| `RequirePrecondition` | Also answers `428` to a write without `If-Match` |
| `Idempotent` | Runs a request once, however many times it is sent, see [Idempotent requests](./idempotency) |
| `Cache` | Lets clients reuse the answer of a `GET` for a while: `.Cache(time.Hour)` |
| `Header` | Describes a header of the response in OpenAPI: `.Header("X-Total", "How many rows")` |
| `Use` | Runs [middleware](./middleware) around this route only |
| `MaxBody` | The largest body, JSON or form, in bytes: `.MaxBody(1 << 20)` for 1 MiB. JSON stops at 128 KiB by default |
| `MCP` | Exposes the route as a tool of the [MCP](./mcp) endpoint |

The input and the output have no option: the types of the handler say them.

> [!TIP]
> Give every route a `Summary`. It is the first thing a reader of your OpenAPI document and an AI agent see of
> the endpoint.

## Route groups

A group shares a prefix, a session or middleware between several routes, so you write them once. It is one element of
the list of a domain:

```go
return orbel.Routes{
	orbel.Get("/products", handler.List).Summary("List the products"),
	orbel.Group("/products/{id:int}").RequireSession().Routes(
		orbel.Patch("", handler.Update).Precondition().Summary("Change a product"),
		orbel.Delete("", handler.Delete).Precondition().Summary("Delete a product"),
	),
}
```

Groups may be nested: the prefix and the middleware of the outer group come first.

## Standard handlers

Some endpoints do not speak JSON, such as the metrics of a library or a file to download. Mount a standard
`http.Handler` with `app.Handle`, at the path that you give, without a version:

```go
app.Handle("GET", "/metrics", metrics)
```

It runs inside the middleware of `app.Use`, and reads a parameter of its path with `r.PathValue("id")`. The rest is its
own: it has no session, no validation and no place in the OpenAPI document.

It reads a body of 1 MiB at most. `MaxBody` sets another limit, in bytes, such as 10 MiB for a webhook:

```go
app.Handle("POST", "/webhooks/payments", payments).MaxBody(10 << 20)
```

Past the limit, reading the body gives an `*http.MaxBytesError`: answer it with a `413`.

It has no [deadline](./configuration#timeouts) either, so that it may stream. Give it one with `Deadline`, before `MaxBody`, when it
reads the database: its context then ends 2 seconds before `WRITE_TIMEOUT`, and it has the time to answer `503` while the
database is frozen.

```go
app.Handle("POST", "/webhooks/payments", payments).Deadline().MaxBody(10 << 20)
```

> [!WARNING]
> Anyone reaches a route of `app.Handle`: guard it yourself, or at your proxy.

## How requests are matched

A text of a path wins over a parameter, whatever the order of the list: `/users/me` is never taken for `/users/{name}`.
When no route matches, Orbel answers with an error that follows the HTTP specification:

| Request | Answer |
| --- | --- |
| `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | The route of that method |
| `HEAD` | The `GET` route, without the body |
| `OPTIONS` | `204` with an `Allow` header listing the methods of the path |
| Another method on a known path | `405` with an `Allow` header |
| An unknown path | `404` |

## Listing your routes

The `routes` command prints every route of the application, with its method, path, version, handler and summary:

```bash
orbel routes
```

When a script or an AI agent reads the list, ask for JSON instead. Each route then carries the schema of its input:

```bash
orbel routes --json
```
