# Testing

## Introduction

Orbel is built with testing in mind. Tests send requests to the application in memory, without starting a server, so a
whole suite runs in seconds. The package `github.com/orbelhq/go-framework/v2/orbeltest` gives each test an API of its
own: tables that the migrations just created, an empty cache and empty uploads. Nothing of a test reaches the next one
or the development server.

## Writing tests

The tests of the API are in `tests/feature`, a folder per domain, and `orbel make resource` writes those of a new
domain. They are standard Go tests, which compare the status, the headers and the JSON of a response with what they
want:

```go
package users_test

import (
	"net/http"
	"testing"

	"github.com/orbelhq/go-framework/v2/orbeltest"

	"app/bootstrap"
	"app/internal/users"
)

func TestAUserIsCreated(t *testing.T) {
	api := orbeltest.New(t, bootstrap.API)
	res := api.Post("/v1/users", users.CreateParams{Email: "ada@example.com", Name: "Ada"})

	if res.Status != http.StatusCreated || res.Header.Get("Location") != "/v1/users/1" {
		t.Fatalf("POST /v1/users = %d, want 201 and /v1/users/1; body: %s", res.Status, res.Body)
	}

	var created struct {
		User users.Response `json:"data"`
	}

	res.Decode(&created)

	if created.User.Name != "Ada" {
		t.Errorf("name = %q, want Ada", created.User.Name)
	}
}

func TestAnInvalidEmailIsNamed(t *testing.T) {
	res := orbeltest.New(t, bootstrap.API).Post("/v1/users", users.CreateParams{Email: "nope", Name: "Ada"})

	var refused struct {
		Errors map[string][]string
	}

	res.Decode(&refused)

	if res.Status != http.StatusUnprocessableEntity || len(refused.Errors["email"]) != 1 {
		t.Errorf("POST /v1/users = %d %v, want 422 on email", res.Status, refused.Errors)
	}
}
```

Write one test per endpoint, and one per rule that refuses.

### Sending requests

| Method | What it sends |
| --- | --- |
| `Get(path)`, `Delete(path)` | A request without a body |
| `Post(path, body)`, `Put(path, body)`, `Patch(path, body)` | The body as JSON |
| `PostForm(path, orbeltest.Form{...})` | A form, whose files are `orbeltest.File("ada.png", content)` |
| `Send(request)` | Any other `*http.Request` |

The headers are the last arguments of each method, in pairs: `api.Get("/users", "Accept-Version", "1")`.

A response has its `Status`, its `Header` and its `Body`. `Decode` reads the JSON into a value of yours, and fails the
test when it cannot.

## The database of the tests

With SQLite, each test has a database in a temporary folder: there is nothing to prepare.

With PostgreSQL or MySQL, the tests run on the same server as the API, in a database of their own: `app_test` when
`DATABASE_URL` names `app`. Create it once, with the user of the API as its owner:

::: code-group

```sql [PostgreSQL]
CREATE DATABASE app_test OWNER app;
```

```sql [MySQL]
CREATE DATABASE app_test;
GRANT ALL ON app_test.* TO app;
```

:::

The tests share this database one after the other, so none may call `t.Parallel()`.

> [!WARNING]
> Every test erases this database and applies the migrations again. Orbel refuses to erase one whose name does not end
> with `_test`, so keep nothing of value under such a name.

## Using a service

`api.App()` gives the application, to prepare rows or a session. This test calls a route behind `RequireSession`:

```go
func TestAnAccountReadsItself(t *testing.T) {
	api := orbeltest.New(t, bootstrap.API)
	session, err := api.App().Sessions().Start(t.Context(), "1", accounts.SignedIn{Role: "member"})
	ada := accounts.SignInParams{Email: "ada@example.com", Password: "correct horse battery"}
	_, signUpErr := accounts.NewService(api.App().Storage()).SignUp(t.Context(), ada, "member")

	if err != nil || signUpErr != nil {
		t.Fatal(err, signUpErr)
	}

	if res := api.Get("/v1/me"); res.Status != http.StatusUnauthorized {
		t.Errorf("GET /v1/me = %d without a session, want 401", res.Status)
	}

	res := api.Get("/v1/me", "Authorization", "Bearer "+session.Token())
	if res.Status != http.StatusOK {
		t.Errorf("GET /v1/me = %d, want 200; body: %s", res.Status, res.Body)
	}
}
```

Here `SignUp` is a method of the accounts that stores the hash of the password.

## Changing a setting

A test reads nothing of `.env` but the kind of its database. Give the settings that it needs in a function, after the
declaration of the API:

```go
api := orbeltest.New(t, bootstrap.API, func(cfg *orbel.Config) { cfg.SessionCookie = true })
```

## Testing a business rule

A rule of a model needs neither a request nor a database. Build the model, then call the rule, in `tests/unit`:

```go
func TestAUserIsDeactivatedOnce(t *testing.T) {
	user := users.User{ID: 1, Email: "ada@example.com", Name: "Ada", Active: true}

	if err := user.Deactivate(); err != nil || user.Active {
		t.Errorf("Deactivate = %v, active: %v, want an inactive user", err, user.Active)
	}

	if err := user.Deactivate(); err == nil {
		t.Error("Deactivate twice = nil, want a refusal")
	}
}
```

## Running tests

`go test ./...` runs the tests alone. `orbel check` runs them too, with the code style and the static analysis:

```bash
orbel check
```
