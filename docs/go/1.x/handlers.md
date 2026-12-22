# Handlers

## Introduction

A handler answers the requests of one route. Handlers are methods of the interface layer of a domain, in
`internal/<domain>/interfaces/handler.go`, and they stay thin: a handler reads the request, calls the `Service` of
its domain and returns its response. The business rules live in the `Service`, which knows nothing of HTTP.

## Writing handlers

A handler takes the request and the validated input, and returns the output and an error:

```go
func (h *Handler) Get(r *orbel.Request, _ orbel.None) (Response, error) {
	user, err := h.service.Find(r.Context(), r.ID())

	return NewResponse(user), err
}
```

Its type is `orbel.HandlerFunc[In, Out]`. `In` is the [input](./validation), or `orbel.None` when the route takes
none, and `Out` is what the route answers. The route reads both from the handler, so the OpenAPI document and
`/docs` always match the code.

### Answering a `201`

To answer a status other than `200`, return an `*orbel.Response`. This handler answers `201` with the
`Location` of the new user:

```go
// Create answers POST /v1/users: creates a user, answers 201 with its Location.
func (h *Handler) Create(r *orbel.Request, params application.CreateParams) (*orbel.Response, error) {
	user, err := h.service.Create(r.Context(), params)
	if err != nil {
		return nil, err
	}

	return orbel.Created(r.Location(user.ID), NewResponse(user)), nil
}
```

## Dependency injection

The `Handler` receives its `Service` in its constructor. The façade of the domain builds both, and `routes/users.go`
calls it:

```go
user := users.NewHandler(app.Storage())
```

Every dependency is written in code, so there is nothing to configure and nothing hidden.

## The request

`*orbel.Request` holds the `*http.Request`, with methods for what a handler reads most:

| Method | Returns |
| --- | --- |
| `r.Context()` | The context of the request, to give to every call |
| `r.ID()`, `r.Int("user_id")`, `r.PathValue("slug")` | The parameters of the path |
| `r.Page()` | The page asked by `?page=2&per_page=20` |
| `r.Location(id)` | The URL of the resource of that id, for a `201` |
| `r.Session()` | The session of a route with `RequireSession()` |
| `r.CheckPrecondition(current)` | `412` when `If-Match` names another version of `current` |
| `r.RequestID()` | The `X-Request-Id` of the request |

> [!WARNING]
> Never write to the `http.ResponseWriter` by hand: return a value or an error. See
> [Responses and errors](./responses).
