# Versioning

## Introduction

Once clients depend on your API, an endpoint can no longer change its contract. Orbel lets you publish a new
version next to the old one instead: each version of the API is a file of routes, served under its own prefix.

## Declaring a version

`routes/v1.go` declares version 1, which is served under `/v1`:

```go
// V1 is version 1 of the API: every route is served under /v1.
func V1(r *orbel.Router, app *orbel.App) {
	userRoutes(r, app)
}
```

The application registers it in `routes/api.go`:

```go
app.Version(1, V1)
```

A client may also call a path without its prefix and choose the version with an `Accept-Version: 1` header.

## Starting a new version

A change that would break clients, such as a field removed or renamed, goes in a new version. Adding a field or a
route is not a breaking change. The `version new` command starts the next version:

```bash
orbel version new
```

It copies the last `routes/vN.go` file to the next one, and declares it in `routes/api.go` with
`app.Version(2, V2)`. Change the new file: the old version keeps answering as before.

## Deprecating a version

When a version is about to go away, announce it with the `version deprecate` command:

```bash
orbel version deprecate -sunset=2027-07-01 1
```

It writes `app.Deprecate(1, since, sunset)` in `routes/api.go`. Every response of version 1 then carries the
`Deprecation` and `Sunset` headers, so clients see the date before the version goes away.
