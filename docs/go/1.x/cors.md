# CORS

## Introduction

A browser page served from another origin, such as `https://app.example.com`, may only call your API when the API
allows it with the CORS headers. The `orbel.CORS` middleware answers them for you.

## Configuring CORS

Allow your front end in `routes/api.go`:

```go
app.Use(orbel.CORS("https://app.example.com"))
```

To allow more origins, pass them as more arguments:

```go
app.Use(orbel.CORS("https://app.example.com", "https://admin.example.com"))
```

`orbel.CORS("*")` opens the API to every site.

The middleware answers the preflight requests itself, and adds the CORS headers to every other response, the
errors included. With a list of origins, every response names `Origin` in `Vary`, so a shared cache never gives
the answer of one origin to another.

## Credentials

A browser only sends a cookie to another origin when the API allows credentials. To use the
[session cookie](./sessions#cookies-for-browsers) from another origin, use `CORSWithCredentials`:

```go
app.Use(orbel.CORSWithCredentials("https://app.example.com"))
```

> [!WARNING]
> `CORSWithCredentials` panics on `"*"`, which would let any site act with the cookie of a user. Name each origin.
