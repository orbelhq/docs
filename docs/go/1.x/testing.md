# Testing

`orbeltest` sends requests to the API without a server. HTTP tests live next to the handlers, in
`internal/users/usersapi`, in the package `usersapi_test`:

```go
func TestAUserIsCreated(t *testing.T) {
	api := orbeltest.New(t, routes.API)
	res := api.Post("/v1/users", users.CreateParams{Email: "ada@example.com", Name: "Ada"})

	var created struct {
		Body usersapi.Response `json:"data"`
	}

	res.Decode(&created)
	want(t, "POST /v1/users", []any{res.Status, res.Header.Get("Location"), created.Body.Name},
		[]any{http.StatusCreated, "/v1/users/1", "Ada"})
}

// want fails the test when what the action gave is not what it should.
func want(t *testing.T, action string, got, expected []any) {
	t.Helper()

	if !reflect.DeepEqual(got, expected) {
		t.Errorf("%s = %v, want %v", action, got, expected)
	}
}
```

Each test gets its own empty storage and cache. Run them with `orbel check`, or `go test -race ./...`.

## Requests

| Call | Sends |
| --- | --- |
| `api.Get("/v1/users")` | A `GET` |
| `api.Post(path, body)`, `Put`, `Patch` | The body as JSON: the params of the domain, or a map to send a wrong type |
| `api.Delete(path)` | A `DELETE` |
| `api.Get("/v1/me", "Authorization", "Bearer "+token)` | Headers, in pairs |
| `api.PostForm(path, orbeltest.Form{"avatar": orbeltest.File("ada.png", png)})` | A multipart form |

The response gives `Status`, `Header` and `Body`; `res.Decode(&v)` reads its JSON. A list decodes into
`struct{ Body []usersapi.Response `json:"data"`; Meta store.Meta }`, the errors of a `422` into
`struct{ Errors map[string][]string }`.

## Tests keep the limits

Tests hold to the limits of `orbel check` too: one `if` per test at most, no block inside a loop. Gather what a
test checks in one comparison, as `want` does, and move a shared setup to a helper that starts with
`t.Helper()`. A test is never skipped or weakened to pass: fix the code.
