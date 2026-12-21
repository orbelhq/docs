# Middleware

## Introduction

Middleware inspect and filter the requests that reach your API. A middleware may limit how often a client calls
the API, add the CORS headers, or refuse every request during a maintenance. An Orbel middleware is the standard
`func(next http.Handler) http.Handler`, so any middleware of the Go ecosystem works too.

## Registering middleware

### Global middleware

To run a middleware for every route, add it in `routes/api.go`, before the first request:

```go
app.Use(app.Throttle("api", 60, time.Minute))
app.Use(orbel.CORS("https://app.example.com"))
```

The first one added runs first. A tool call on `POST /mcp` runs through the same middlewares.

### Assigning middleware to routes

To run a middleware for one route only, use the `Use` method of the route. For a group of routes, use the `Use`
method of the group:

```go
orbel.Post(r, "/sessions", auth.Create).Use(app.Throttle("login", 5, time.Minute))

r.Group("/admin", func(admin *orbel.Router) {
	admin.Use(adminOnly)
	orbel.Get(admin, "/stats", stats.Show)
})
```

## Defining middleware

This middleware answers `503` to every request while the file `storage/down` exists:

```go
// Maintenance answers 503 to every request while the file storage/down exists.
func Maintenance(next http.Handler) http.Handler {
	return maintenance{next: next}
}

type maintenance struct {
	next http.Handler
}

func (m maintenance) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if _, err := os.Stat("storage/down"); err != nil {
		m.next.ServeHTTP(w, r)

		return
	}

	w.Header().Set("Content-Type", "application/problem+json")
	w.WriteHeader(http.StatusServiceUnavailable)
	_, _ = w.Write([]byte(`{"type":"about:blank","title":"Service Unavailable","status":503}`))
}
```

A type with a `ServeHTTP` method keeps each block at one level of nesting, as `orbel check` requires. A middleware
that stops a request answers problem details, as every error of the API does.

## Built-in middleware

| Middleware | Page |
| --- | --- |
| `orbel.CORS(origins...)`, `orbel.CORSWithCredentials(origins...)` | [CORS](./cors) |
| `app.Throttle(name, requests, window)` | [Rate limiting](./rate-limiting) |
