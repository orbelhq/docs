# HTTP behavior

## Introduction

Orbel follows the HTTP standards for you. This page lists what every response receives, and what Orbel leaves out
on purpose, so you know exactly what a client of your API can rely on.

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
| Limits | A JSON body up to 1 MB (`413`) that nests up to 32 arrays or objects (`400`) |

### Safe retries with `If-Match`

Every `GET` answer carries an `ETag`. A client that sends it back in `If-Match` with a write is sure to change
the version it read: if another request changed the resource in between, the write answers `412` and the client
reads it again before retrying.

```bash
curl -X PATCH http://localhost:8000/v1/users/1 \
  -H 'Content-Type: application/json' \
  -H 'If-Match: <the ETag of the GET answer>' \
  -d '{"name": "Ada Lovelace"}'
```

## What Orbel leaves out

| Not answered | Why |
| --- | --- |
| `ETag` on a `PATCH` or `PUT` answer | The next `GET` gives the tag of what is stored; a tag computed on the write answer could differ from it |
| `Link` headers (pagination, deprecation) | The list answers `meta` (`page`, `per_page`, `total`, `last_page`); `Deprecation` and `Sunset` carry the dates |
| `406` on `Accept` | The API speaks JSON only; RFC 9110 lets a server ignore `Accept` |
| `Last-Modified`, `Range`, `Prefer` | The strong `ETag` already validates a cache; JSON answers are not read in ranges |
| `Idempotency-Key` | Use `If-Match` to make a write safe to retry |

## Storage and unique values

The `unique:users` rule compares the value as it is stored, so `Ada@example.com` and `ada@example.com` are two
different values. Give an email the `lowercase` rule to store and compare it in lowercase:

```php
'email' => 'required|email|lowercase|unique:users',
```

Two requests that send the same value at the same moment may both pass `unique`. Only the database can decide
between them, so write a `UNIQUE` index in the migration of every `unique` field. With the index, the second write
answers `409 Conflict`.

> [!WARNING]
> The JSON file storage has no index. It is made for demos and for a single server.

## Host and production

With debug on, a request from your own computer to a `Host` other than `localhost` answers `421`: a page whose DNS
name was rebound to `127.0.0.1` cannot read the API. The `/mcp` endpoint checks the `Host` too. In production, the
web server in front of the API (Caddy, with Capsule) serves only your domain names and provides TLS.

## Uploaded files

An upload is stored outside `public/`, under a random name, with the extension of its content and the file mode
`0600`. Serve it through an action, never include it, and keep the `X-Content-Type-Options: nosniff` header. See
[File uploads](./uploads).
