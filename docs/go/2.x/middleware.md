# Middleware

## Introduction

Middleware inspect and filter the requests that reach your application. A middleware may refuse a request that does not
say who sends it, limit how often a client calls the API, or add a header to every response. An Orbel middleware is the
standard `func(next http.Handler) http.Handler`, so any middleware of the Go ecosystem works too.

## Defining middleware

A middleware either answers, or hands the request to the next handler. Write yours in `bootstrap/middleware`. This one
only lets the requests that name their client through:

```go
// Package middleware holds the middlewares of the project.
package middleware

import (
	"encoding/json"
	"net/http"

	"github.com/orbelhq/go-framework/v2/problem"
)

// RequireClient refuses a request that does not name its client.
func RequireClient(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("X-Client") != "" {
			next.ServeHTTP(w, r)

			return
		}

		refused := problem.New(http.StatusForbidden, "Name your client in X-Client.")
		w.Header().Set("Content-Type", problem.MediaType)
		w.WriteHeader(refused.Status)
		_ = json.NewEncoder(w).Encode(refused.Document())
	})
}
```

A middleware that stops a request answers problem details, as the errors of the API do, without the `instance` that
Orbel adds to its own. A rule that needs the [session](./sessions#checking-a-role), a table or a domain is no work for a
middleware: write it in the handler or in the service. `orbel check` refuses the storage and the domains in
`bootstrap/middleware`.

> [!WARNING]
> Every request goes through the same value of a middleware. Never store the data of a request in it: put it in the
> context of the request.

## Registering middleware

### Around some routes

To run a middleware around one route, add it with the `Use` method of the route:

```go
orbel.Post("/sessions", handler.SignIn).Summary("Sign in").Use(app.Throttle(5, time.Minute)),
```

For several routes, a [group](./routing#route-groups) writes it once:

```go
orbel.Group("/admin").RequireSession().Use(middleware.RequireClient).Routes(
	orbel.Get("/stats", handler.Show).Summary("Show what each user spent"),
),
```

They run after the route is found, in the order that you write them, before the session, the validation and the handler.

### Around every route

To run a middleware for every request, register it in `bootstrap/app.go`, the first one outermost:

```go
app.Use(orbel.CORS("https://app.example.com"))
app.Use(app.Throttle(60, time.Minute))
```

These run before the route is found, so they see every response, the errors included (`404`, `405`, `422`). Only `GET
/health`, `GET /ready`, the `421` to an unknown host and, in debug, `/docs` and `/openapi.json` answer before them.

## Built-in middleware

| Middleware | Page |
| --- | --- |
| `orbel.CORS(origins...)`, `orbel.CORSWithCredentials(origins...)` | [CORS](./cors) |
| `app.Throttle(requests, window)` | [Rate limiting](./rate-limiting) |
