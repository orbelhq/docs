# Routing

## Introduction

Every endpoint of an Orbel API is declared in a routes file. A route ties an HTTP method and a path to a typed
handler, and the handler gives the input and the output of the route. Orbel reads them to validate requests, to
write the OpenAPI document and the `/docs` page, and to expose the endpoint to AI agents, so a route is the single
place where an endpoint is described.

## Basic routing

A route is one line: the method, the path and the handler.

```go
orbel.Get(r, "/users/{id}", user.Get).Summary("Show a user")
```

### The routes files

The routes of a domain live in their own file, such as `routes/users.go`. The function of the file receives the
router of a version and the application:

```go
func userRoutes(r *orbel.Router, app *orbel.App) {
	user := usersapi.NewHandler(users.NewService(app.Storage()))

	orbel.Get(r, "/users", user.List).Summary("List the users")
	orbel.Get(r, "/users/{id}", user.Get).Summary("Show a user")
	orbel.Post(r, "/users", user.Create).Summary("Create a user")
	orbel.Patch(r, "/users/{id}", user.Update).Summary("Change a user")
	orbel.Delete(r, "/users/{id}", user.Delete).Summary("Delete a user")
}
```

Each version of the API lists its domains in its own file, such as `routes/v1.go`, see [Versioning](./versioning).

### Available router functions

`orbel.Get`, `orbel.Post`, `orbel.Put`, `orbel.Patch` and `orbel.Delete` accept any
[typed handler](./handlers). You never declare `HEAD` or `OPTIONS` routes yourself: `HEAD` runs the `GET` route,
and Orbel answers `OPTIONS` for every known path.

> [!WARNING]
> Every route is declared before the API serves its first request. A route added later panics.

## Route parameters

A segment wrapped in braces captures a part of the path. The handler reads it from the request:

| Path | Read with |
| --- | --- |
| `/users/{id}` | `r.ID()`, an `int` |
| `/users/{user_id}/posts` | `r.Int("user_id")` |
| `/pages/{slug}` | `r.PathValue("slug")`, a non-empty text |

`{id}` and any name ending in `_id` only match integers, so `/users/abc` answers `404` before your code runs.
`r.ID()` panics on a route without `{id}`: that is a mistake of the code, never of the client.

## Describing a route

Each router function returns the route it declared. You may chain options on it to complete the contract of the
endpoint:

```go
orbel.Post(r, "/users/{id}/rename", user.Rename).
	Summary("Rename a user").
	Returns(usersapi.Example).
	RequireSession().
	MCP()
```

| Method | Effect |
| --- | --- |
| `Summary("Show a user")` | Names the operation in the OpenAPI document |
| `Returns(usersapi.Example)` | Gives an example response |
| `RequireSession()` | Answers `401` without a valid Bearer token, see [Sessions](./sessions) |
| `Use(middleware)` | Runs a middleware for this route only, see [Middleware](./middleware) |
| `MCP()` | Exposes the route as a tool on `POST /mcp`, see [MCP](./mcp) |

## Route groups

The `Group` method of the router declares routes under a shared prefix, with middlewares of their own:

```go
r.Group("/admin", func(admin *orbel.Router) {
	admin.Use(adminOnly)
	orbel.Get(admin, "/stats", stats.Show) // GET /v1/admin/stats
})
```

## How requests are matched

When no route matches a request, Orbel answers with an error that follows the HTTP specification:

| Request | Answer |
| --- | --- |
| A known path and method | The route |
| `HEAD` | The `GET` route |
| `OPTIONS` | `204` with an `Allow` header |
| Another method on a known path | `405` with an `Allow` header |
| An unknown path | `404` |

## Listing your routes

The `routes` command prints every route of the application, with its handler:

```bash
orbel routes
```
