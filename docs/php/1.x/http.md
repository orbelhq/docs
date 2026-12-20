# HTTP behavior

Orbel answers the HTTP standards for you. This page lists what every response gets, and what Orbel leaves
out on purpose, so you know what a client can rely on.

## What every response gets

| Topic | Behavior |
| --- | --- |
| Errors | Problem details (RFC 9457), `application/problem+json`, described in the OpenAPI document |
| `ETag` | A strong tag on each `GET` and `HEAD` answer; `If-None-Match` answers `304` |
| `If-Match` | On `PUT`, `PATCH` and `DELETE`, a tag that no longer matches answers `412`: read again, then retry |
| `If-None-Match: *` on a write | Answers `412` when the resource exists |
| Compression | `gzip` for a JSON or text body of 1 KB or more, when the client accepts it |
| `Cache-Control` | `no-cache`; `private, no-cache` with a token or a session cookie; `no-store` on `401` and with `Set-Cookie` |
| Security headers | `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff` |
| `401` | `WWW-Authenticate: Bearer` (RFC 6750) |
| Versions | `Deprecation` and `Sunset` on a deprecated version |

## What Orbel leaves out

| Not answered | Why |
| --- | --- |
| `ETag` on a `PATCH` or `PUT` answer | The next `GET` gives the tag of what is stored; a tag computed on the write answer could differ from it |
| `Link` headers (pagination, deprecation) | The list answers `meta` (`page`, `per_page`, `total`, `last_page`); `Deprecation` and `Sunset` carry the dates |
| `406` on `Accept` | The API speaks JSON only; RFC 9110 lets a server ignore `Accept` |
| `Last-Modified`, `Range`, `Prefer` | The strong `ETag` already validates a cache; JSON answers are not read in ranges |
| `Idempotency-Key` | Use `If-Match` to make a write safe to retry |

## Storage and unique values

`unique:users` compares the value as it is stored: `Ada@example.com` and `ada@example.com` are two values.
Give an email `lowercase` to store and compare it in lowercase:

```php
'email' => 'required|email|lowercase|unique:users',
```

Two requests that send the same value at the same moment can both pass `unique`. Only the database decides
then: write a `UNIQUE` index in the migration of every `unique` field. With it, the second write answers
`409 Conflict`. The JSON file storage has no index: it is made for demos and a single server.

## Host and production

In debug, a request from your own computer to a `Host` other than localhost answers `421`: a page whose
DNS name was rebound to `127.0.0.1` cannot read the API. `/mcp` checks the `Host` too. In production, the
web server in front (Caddy with Capsule) serves only your domain names and gives TLS.

## Uploaded files

An upload is stored outside `public/`, under a random name, with the extension of its content and mode
`0600`. Serve it through an action, never include it, and keep `X-Content-Type-Options: nosniff`.
