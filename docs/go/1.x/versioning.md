# Versioning

Each version of the API is a file of routes. `routes/v1.go` declares version 1, served under `/v1`:

```go
// V1 is version 1 of the API: every route is served under /v1.
func V1(r *orbel.Router, app *orbel.App) {
	userRoutes(r, app)
}
```

`routes/api.go` declares it: `app.Version(1, V1)`. A client can also call a path without prefix with an
`Accept-Version: 1` header.

## A new version

A change that would break clients, such as a field removed or renamed, goes in a new version. Adding a field or
a route is not breaking.

```bash
orbel version new
```

It copies the last `routes/vN.go` to the next one and declares it in `routes/api.go` with
`app.Version(2, V2)`. Change the new file; the old version keeps answering as before.

## Deprecate a version

```bash
orbel version deprecate -sunset=2027-07-01 1
```

It writes `app.Deprecate(1, since, sunset)` in `routes/api.go`. Every response of version 1 then carries the
`Deprecation` and `Sunset` headers, so that clients see the date before the version goes away.
