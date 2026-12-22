# Your first endpoint

## Introduction

An endpoint in Orbel is one line in a routes file and one method of a handler. This page walks you through adding
`POST /v1/users/{id}/rename` to the users domain of a new project. Each step lives in its own layer: the input and
the rule in the application layer, the handler in the interface layer, and the route in `routes`.

## Defining the input

The input of the endpoint is a struct of the application layer, in `internal/users/application/params.go`. Its
`validate` tags are the rules of the body:

```go
// RenameParams is the body of POST /v1/users/1/rename.
type RenameParams struct {
	Name string `json:"name" validate:"required,max=80"`
}
```

## Writing the rule

The `Service` of the domain holds what the API does. Add the method to `internal/users/application/service.go`:

```go
// Rename gives the user of the id a new name.
func (s *Service) Rename(ctx context.Context, id int, params RenameParams) (domain.User, error) {
	return s.table.Update(ctx, id, params)
}
```

## Writing the handler

The handler reads the request and calls the `Service`. Add it to `internal/users/interfaces/handler.go`:

```go
// Rename answers POST /v1/users/1/rename.
func (h *Handler) Rename(r *orbel.Request, params application.RenameParams) (Response, error) {
	user, err := h.service.Rename(r.Context(), r.ID(), params)

	return NewResponse(user), err
}
```

The second argument of the handler is the validated body, and its result is written in `{"data": ...}`. To learn
every shape a handler may take, see [Handlers](./handlers).

## Declaring the route

Finally, declare the route in `routes/users.go`:

```go
orbel.Post(r, "/users/{id}/rename", user.Rename).
	Summary("Rename a user").
	Returns(users.Example)
```

The endpoint now answers:

```bash
curl -X POST http://localhost:8000/v1/users/1/rename \
  -H 'Content-Type: application/json' -d '{"name": "Grace"}'
```

```json
{"data": {"id": 1, "email": "ada@example.com", "name": "Grace"}}
```

Orbel handles every other case for you. An empty name answers `422` with the field in error, and an unknown id
answers `404`, both as [problem details](./responses). The route also appears in the OpenAPI document and on
`/docs`, with its input and its output.

## Testing the endpoint

Add a test next to the handler, in the `interfaces_test` package:

```go
func TestAUserIsRenamed(t *testing.T) {
	api, _ := withAda(t)
	res := api.Post("/v1/users/1/rename", application.RenameParams{Name: "Grace"})

	var renamed struct {
		Body interfaces.Response `json:"data"`
	}

	res.Decode(&renamed)
	want(t, "POST /v1/users/1/rename", []any{res.Status, renamed.Body.Name}, []any{http.StatusOK, "Grace"})
}
```

Then run the checks of the project. When `orbel check` passes, your endpoint is done. See [Testing](./testing).
