# HTTP behavior

Orbel answers the HTTP standards for you. This page lists what every response gets, so you know what a client
can rely on.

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
| Limits | A JSON body up to 1 MB (`413`), a multipart form up to 10 MB, 100 items per page |

## Lost updates

A client reads a user, then changes it. Between the two, someone else may change it too. The `ETag` of the
`GET` sent back in `If-Match` stops that:

```go
// Update answers PATCH /v1/users/1, unless If-Match names another version.
func (h *Handler) Update(r *orbel.Request, params users.UpdateParams) (Response, error) {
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

A `412` tells the client to read again, then retry.

## Host and production

`app.Run` stops gracefully when its context ends, after the requests in flight. In debug on `127.0.0.1`, a
request to a `Host` other than localhost answers `421`: a page whose DNS name was rebound to `127.0.0.1` cannot
read the API. In production, put the API behind a proxy that gives TLS, and list it in `TRUSTED_PROXIES`.
