# CORS

A browser calls an API of another origin only when the API allows it. Allow your front end in `routes/api.go`:

```go
app.Use(orbel.CORS("https://app.example.com"))
```

List more origins as more arguments: `orbel.CORS("https://app.example.com", "https://admin.example.com")`.
`orbel.CORS("*")` opens the API to every site.

The middleware answers preflight requests itself and adds the CORS headers to every other response, errors
included. With a list of origins, every response names `Origin` in `Vary`, so that a shared cache never gives
the answer of one origin to another.

## With the session cookie

A browser sends a cookie to another origin only when the API allows credentials:

```go
app.Use(orbel.CORSWithCredentials("https://app.example.com"))
```

It panics on `"*"`, which would let any site act with the cookie of a user: name each origin. See
[Sessions](./sessions).
