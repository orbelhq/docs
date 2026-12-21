# Your first endpoint

An endpoint is one line in a routes file and one method of a handler. This page adds
`POST /v1/users/{id}/rename` to the skeleton.

## 1. The input

The input is a struct of the application layer, in `internal/users/params.go`. Its `validate` tags are the
rules:

```go
// RenameParams is the body of POST /v1/users/1/rename.
type RenameParams struct {
	Name string `json:"name" validate:"required,max=80"`
}
```

## 2. The rule

The `Service` of the domain holds what the API does, in `internal/users/service.go`:

```go
// Rename gives the user of the id a new name.
func (s *Service) Rename(ctx context.Context, id int, params RenameParams) (User, error) {
	return s.table.Update(ctx, id, params)
}
```

## 3. The handler

The handler reads the request and calls the `Service`, in `internal/users/usersapi/handler.go`:

```go
// Rename answers POST /v1/users/1/rename.
func (h *Handler) Rename(r *orbel.Request, params users.RenameParams) (Response, error) {
	user, err := h.service.Rename(r.Context(), r.ID(), params)

	return NewResponse(user), err
}
```

Its second argument is the validated body. Its result is written in `{"data": ...}`.

## 4. The route

One line in `routes/users.go`:

```go
orbel.Post(r, "/users/{id}/rename", user.Rename).
	Summary("Rename a user").
	Returns(usersapi.Example)
```

```bash
curl -X POST http://localhost:8000/v1/users/1/rename \
  -H 'Content-Type: application/json' -d '{"name": "Grace"}'
```

```json
{"data": {"id": 1, "email": "ada@example.com", "name": "Grace"}}
```

An empty name answers `422` with the field in error, an unknown id answers `404`, both as
[problem details](./responses). The route is in the OpenAPI document and on `/docs` with its input and its
output.

## 5. A test

```go
func TestAUserIsRenamed(t *testing.T) {
	api := withAda(t)
	res := api.Post("/v1/users/1/rename", users.RenameParams{Name: "Grace"})

	var renamed struct {
		Body usersapi.Response `json:"data"`
	}

	res.Decode(&renamed)
	want(t, "POST /v1/users/1/rename", []any{res.Status, renamed.Body.Name}, []any{http.StatusOK, "Grace"})
}
```

Then run `orbel check`. See [Testing](./testing).
