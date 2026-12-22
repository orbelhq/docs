# HTTP behavior

## Introduction

Orbel follows the HTTP standards for you. This page lists what every response receives, so you know exactly what a
client of your API can rely on.

## What every response gets

| Topic | Behavior |
| --- | --- |
| Errors | Problem details (RFC 9457), `application/problem+json`, described in the OpenAPI document |
| `ETag` | On each `200` to a `GET`; `If-None-Match` answers `304` |
| `If-Match` | On a write whose handler calls `r.CheckPrecondition`, a tag that no longer matches answers `412` |
| Compression | `gzip` for a JSON or text body of 1 KB or more, when the client accepts it |
| `Cache-Control` | `no-cache`; `private, no-cache` with a token or a session cookie; `no-store` on `401` and with `Set-Cookie` |
| Security headers | `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff` |
| `X-Request-Id` | On every response, and in the log line of the request |
| `401` | `WWW-Authenticate: Bearer` (RFC 6750) |
| Versions | `Vary: Accept-Version` on a path without prefix; `Deprecation` and `Sunset` on a deprecated version |
| Limits | A JSON body up to 128 KiB (`413`) that nests up to 32 arrays or objects (`400`), a multipart form up to 10 MB, 100 items per page |

A route that takes a larger JSON body says so:

```go
orbel.Post(r, "/imports", imports.Create).MaxBody(1 << 20) // 1 MiB
```

## Preventing lost updates

A client reads a user, then changes it. Between the two requests, someone else may change it too. When the client
sends the `ETag` of its `GET` back in `If-Match`, the handler can refuse a write on a version it did not read:

```go
// Update answers PATCH /v1/users/1, unless If-Match names another version.
func (h *Handler) Update(r *orbel.Request, params application.UpdateParams) (Response, error) {
	current, err := h.service.Find(r.Context(), r.ID())
	if err != nil {
		return Response{}, err
	}

	if err := r.CheckPrecondition(NewResponse(current)); err != nil {
		return Response{}, err
	}

	user, err := h.service.Update(r.Context(), r.ID(), params)

	return NewResponse(user), err
}
```

The answer is then `412`, which tells the client to read the user again, then retry.

## Host and production

`app.Run` stops gracefully when its context ends, after the requests in flight.

On a server, list the names and addresses that clients call the API by in `APP_HOSTS`, without a port:

```ini
APP_HOSTS=api.example.com,10.0.0.2
```

A request to another host then answers `421`, so a page whose DNS name was rebound to your server cannot read the
API. `localhost` and `GET /health` always answer. Without `APP_HOSTS`, the API answers any host in production, and
only `localhost` in debug: to call it from your phone or from another container, add the name or the address that they
use.

In production, put the API behind a proxy that provides TLS, and list it in `TRUSTED_PROXIES`.

## Compression and secrets

A compressed answer has a size that depends on its content. When one answer holds both a secret and a text that the
caller chose, such as a search term, an attacker who watches the sizes can guess the secret (the BREACH attack). So
never put a token, such as the CSRF token, in an answer that repeats a value of the request.
