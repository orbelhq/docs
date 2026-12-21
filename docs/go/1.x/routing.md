# Routing

A route is one line: the method, the path and the handler. The routes of a domain live in their own file,
`routes/users.go`, and each version lists its domains in `routes/v1.go`.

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

`orbel.Get`, `Post`, `Put`, `Patch` and `Delete` take any [typed handler](./handlers): the handler gives the
input and the output of the route, for the validation, the OpenAPI document and `/docs`.

## Path parameters

| Path | Read with |
| --- | --- |
| `/users/{id}` | `r.ID()`, an `int` |
| `/users/{user_id}/posts` | `r.Int("user_id")` |
| `/pages/{slug}` | `r.PathValue("slug")`, a non-empty text |

`{id}` and a name ending in `_id` match integers only: `/users/abc` answers `404`. `r.ID()` panics on a route
without `{id}`, a mistake of the code, never of the client.

## On a route

| Method | Effect |
| --- | --- |
| `.Summary("Show a user")` | Names the operation in the OpenAPI document |
| `.Returns(usersapi.Example)` | Gives an example response |
| `.RequireSession()` | Answers `401` without a valid Bearer token. See [Sessions](./sessions) |
| `.Use(middleware)` | Runs a middleware for this route only |
| `.MCP()` | Exposes the route as a tool on `POST /mcp`. See [MCP](./mcp) |

## Groups

`r.Group` declares routes under a prefix, with middlewares of their own:

```go
r.Group("/admin", func(admin *orbel.Router) {
	admin.Use(adminOnly)
	orbel.Get(admin, "/stats", stats.Show) // GET /v1/admin/stats
})
```

## What the router answers

A path that matches no route answers `404`, a known path with another method `405` with `Allow`, `OPTIONS`
answers `204` with `Allow`, and `HEAD` runs the `GET` route. Every route is declared before the API serves its
first request: a route added later panics.

`orbel routes` lists every route with its handler.
