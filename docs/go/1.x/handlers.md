# Handlers

A handler is a method of the interface layer, in `internal/<domain>/<domain>api/handler.go`. It takes the
request and the validated input, and returns the output and an error:

```go
func (h *Handler) Get(r *orbel.Request, _ orbel.None) (Response, error) {
	user, err := h.service.Find(r.Context(), r.ID())

	return NewResponse(user), err
}
```

Its type is `orbel.HandlerFunc[In, Out]`. `In` is the [input](./validation), `orbel.None` for none. `Out` is
what the route answers. The route reads both from the handler, so the OpenAPI document and `/docs` always
match the code.

## A thin handler

A handler reads the request, calls the `Service` of its domain and answers its `Response`. The business rules
live in the `Service`, which knows nothing of HTTP:

```go
// Create answers POST /v1/users: creates a user, answers 201 with its Location.
func (h *Handler) Create(r *orbel.Request, params users.CreateParams) (*orbel.Response, error) {
	user, err := h.service.Create(r.Context(), params)
	if err != nil {
		return nil, err
	}

	return orbel.Created(r.Location(user.ID), NewResponse(user)), nil
}
```

The `Handler` gets its `Service` in its constructor, in `routes/users.go`:

```go
user := usersapi.NewHandler(users.NewService(app.Storage()))
```

## The request

`*orbel.Request` holds the `*http.Request`, with:

| Method | Returns |
| --- | --- |
| `r.Context()` | The context of the request, to give to every call |
| `r.ID()`, `r.Int("user_id")`, `r.PathValue("slug")` | The parameters of the path |
| `r.Page()` | The page asked by `?page=2&per_page=20` |
| `r.Location(id)` | The URL of the resource of that id, for a `201` |
| `r.Session()` | The session of a route with `.RequireSession()` |
| `r.CheckPrecondition(current)` | `412` when `If-Match` names another version of `current` |
| `r.RequestID()` | The `X-Request-Id` of the request |

Never write to the `http.ResponseWriter` by hand: return a value or an error. See [Responses](./responses).
