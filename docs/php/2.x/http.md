# HTTP behavior

## Introduction

Orbel follows the HTTP standards for you. This page lists what every response receives, and what Orbel leaves out
on purpose, so you know exactly what a client of your API can rely on.

## What every response gets

| Topic | Behavior |
| --- | --- |
| Errors | Problem details (RFC 9457), `application/problem+json`, described in the OpenAPI document |
| `ETag` | A strong tag on each `GET` and `HEAD` answer; `If-None-Match` answers `304` |
| `If-Match` | On `PUT`, `PATCH` and `DELETE`, a tag that no longer matches answers `412`: read again, then retry. The check and the write run under a lock of the resource, so of two writes with the same tag, one passes and the other answers `412` |
| `If-None-Match: *` on a write | Answers `412` when the resource exists |
| Compression | `gzip` for a JSON or text body of 1 KB or more, when the client accepts it |
| `Cache-Control` | `no-cache`; `private, no-cache` with a token or a session cookie; `no-store` on `401` and with `Set-Cookie` |
| Security headers | `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff` |
| `401` | `WWW-Authenticate: Bearer` (RFC 6750); an error with its own `WWW-Authenticate`, such as a `403`, keeps its status |
| `201` | `Location` only when a `GET` route answers it |
| `204`, `304` | No `Content-Type` |
| Versions | `Deprecation` and `Sunset` on every response of a deprecated version, its errors included |
| Limits | A JSON body up to 128 KiB (`413`) that nests up to 32 arrays or objects (`400`) |

A route that takes a larger JSON body says so:

```php
$router->post('/imports', [ImportController::class, 'store'])
    ->maxBody(1_048_576); // 1 MiB
```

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

Two requests that send the same value at the same moment may both pass `unique`. The storage then decides between
them, and the second write answers `409 Conflict`. The JSON files do it by themselves. In a database, only an index
can: write a `UNIQUE` index in the migration of every `unique` field.

> [!WARNING]
> The [JSON file storage](./repositories) is made for small tables on a single server. A table takes 8 MiB at most:
> beyond, a create or an update answers `507`. Reads and deletes still work. Move the table to a
> [database](./database) with `STORAGE_DRIVER=database`.

## Host and production

On a server, list the names and addresses that clients call the API by in `APP_HOSTS`, without a port:

```dotenv
APP_HOSTS=api.example.com,10.0.0.2
```

A request to another host then answers `421`, so a page whose DNS name was rebound to your server cannot read the
API. `localhost` and `GET /health` always answer. Without `APP_HOSTS`, the API answers any host in production, and
only `localhost` in [debug](./configuration#debug-mode).

The web server in front of the API (Caddy, with Capsule) serves only your domain names and provides TLS.

## Compression and secrets

A compressed answer has a size that depends on its content. When one answer holds both a secret and a text that the
caller chose, such as a search term, an attacker who watches the sizes can guess the secret (the BREACH attack). So
never put a token, such as the CSRF token, in an answer that repeats a value of the request.

## Uploaded files

An upload is stored outside `public/`, under a random name, with the extension of its content and the file mode
`0600`. Serve it through an action, never include it, and keep the `X-Content-Type-Options: nosniff` header. See
[File uploads](./uploads).
