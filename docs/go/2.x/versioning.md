# Versioning

## Introduction

Once clients depend on your API, an endpoint can no longer change its contract. Orbel lets you publish a new
version next to the old one instead: `bootstrap/routes.go` lists the domains of each version, served under its own
prefix.

```go
app.Version(1, users.Routes(app), products.Routes(app))
app.Version(2, users.RoutesV2(app), products.Routes(app))
```

Adding a route or a field to a response breaks no client, so it needs no new version. Removing or renaming a field,
requiring a new one and answering another status do.

## Starting a new version

The `version new` command starts the next version. In `bootstrap/routes.go`, it adds a call that lists the domains of
the last version:

```bash
orbel version new
```

`/v2` then answers next to `/v1`, which stays untouched. Remove the domains that the new version drops. For a domain
that changes, write what differs in a file of its own. Here, version 2 says `status` in place of `active`:

```go
// internal/users/v2.go

// ResponseV2 is the JSON of a user in version 2, which says status in place of active.
type ResponseV2 struct {
	ID     int    `json:"id"`
	Email  string `json:"email"`
	Name   string `json:"name"`
	Status string `json:"status"`
}

// NewResponseV2 is what version 2 shows of a user.
func NewResponseV2(user User) ResponseV2 {
	status := "inactive"
	if user.Active {
		status = "active"
	}

	return ResponseV2{ID: user.ID, Email: user.Email, Name: user.Name, Status: status}
}

// ShowV2 answers a user in version 2.
func (h *Handler) ShowV2(r *orbel.Request, in ShowParams) (ResponseV2, error) {
	user, err := h.service.Find(r.Context(), in.ID)

	return NewResponseV2(user), err
}

// RoutesV2 are the routes of the users in version 2.
func RoutesV2(app *orbel.App) orbel.Routes {
	handler := NewHandler(NewService(app.Storage()))

	return orbel.Routes{
		orbel.Get("/users/{id:int}", handler.ShowV2).Summary("Show a user"),
	}
}
```

List `users.RoutesV2(app)` in the second version, in place of `users.Routes(app)`. The service, the model and the table
stay shared.

## The `Accept-Version` header

A client may also call a path without its prefix and choose the version with the `Accept-Version` header:

```bash
# served by /v1/users/1
curl http://localhost:8000/users/1 -H 'Accept-Version: 1'
```

> [!NOTE]
> A proxy sees the path without its version, `/users/1`. When a rule of your proxy matches `/v1/...`, remove
> `Accept-Version` at the proxy, or guard the routes in the API.

## Deprecating a version

When a version is about to go away, announce it with the `version deprecate` command:

```bash
orbel version deprecate 1 --sunset=2027-07-01
```

The command adds a line to `bootstrap/routes.go`, with the day of today and the day the version stops answering:

```go
app.Deprecate(1, time.Date(2026, 12, 23, 0, 0, 0, 0, time.UTC), time.Date(2027, 7, 1, 0, 0, 0, 0, time.UTC))
```

Every response of a route of `/v1` then carries the `Deprecation` header (RFC 9745) and the `Sunset` header (RFC 8594),
so clients see the dates before the version goes away. To tell them what to do, link the page that explains the change,
after that line:

```go
app.DeprecationLink(1, "https://example.com/changes/v2")
```

The responses then carry it in a `Link` header. The headers are an announcement: on the last day, remove the lines of
the version yourself.
