# Testing

## Introduction

The `orbeltest` package sends requests to the API without starting a server. HTTP tests live next to the
handlers, such as in `internal/users/interfaces`, in the `interfaces_test` package. Each test gets its own empty
storage and cache.

## Writing tests

`orbeltest.New` builds the API for a test. The test sends requests and compares what it receives:

```go
func TestAUserIsCreated(t *testing.T) {
	api := orbeltest.New(t, routes.API)
	res := api.Post("/v1/users", application.CreateParams{Email: "ada@example.com", Name: "Ada"})

	var created struct {
		Body interfaces.Response `json:"data"`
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

## Sending requests

| Call | Sends |
| --- | --- |
| `api.Get("/v1/users")` | A `GET` |
| `api.Post(path, body)`, `Put`, `Patch` | The body as JSON: the params of the domain, or a map to send a wrong type |
| `api.Delete(path)` | A `DELETE` |
| `api.Get("/v1/me", "Authorization", "Bearer "+token)` | Headers, in pairs |
| `api.PostForm(path, orbeltest.Form{"avatar": orbeltest.File("ada.png", png)})` | A multipart form |

### Reading responses

The response gives `Status`, `Header` and `Body`, and `res.Decode(&v)` reads its JSON. A list decodes into a struct
with its rows and its pagination:

```go
var list struct {
	Body []interfaces.Response `json:"data"`
	Meta store.Meta
}
```

The errors of a `422` decode into `struct{ Errors map[string][]string }`.

## Tests keep the limits

Tests hold to the limits of `orbel check` too: one `if` per test at most, and no block inside a loop. Gather what a
test checks in one comparison, as `want` does, and move a shared setup to a helper that starts with `t.Helper()`.

> [!WARNING]
> A test is never skipped or weakened to pass: fix the code.

## Running tests

Run the tests with the rest of the checks, or on their own with the race detector:

```bash
orbel check
go test -race ./...
```
