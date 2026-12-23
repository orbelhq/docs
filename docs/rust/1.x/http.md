# HTTP behavior

## Introduction

Orbel follows the HTTP standards for you. This page lists what every response receives, and what Orbel leaves out
on purpose, so you know exactly what a client of your API can rely on.

## What every response gets

| Topic | Behavior |
| --- | --- |
| Errors | Problem details (RFC 9457), `application/problem+json`, described in the OpenAPI document |
| `ETag` | A strong tag on each `200` answer to `GET` and `HEAD`, where `If-None-Match` answers `304`, on a `201`, a `PUT` or a `PATCH` that shows the resource, and on an [action](#a-version-of-your-own) that names its version |
| `If-Match` | On a write, a tag that no longer matches answers `412`, see [below](#concurrent-changes-with-if-match) |
| Compression | `gzip` for a JSON or text body of 1 KB or more, when the client accepts it |
| `Cache-Control` | `no-cache`; `private, no-cache` with a token or a session cookie; `no-store` on `401` and on an answer that sets a cookie; `max-age` on a route with `cache` |
| Security headers | `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff` |
| `401`, `405` | `WWW-Authenticate: Bearer` (RFC 6750), `Allow` with the methods of the path |
| `415` | On a body that is not JSON, in `application/merge-patch+json` or `application/json-patch+json`, with a `Content-Encoding`, or in another charset than UTF-8 |
| `RateLimit`, `RateLimit-Policy` | The [limit](./rate-limiting#the-responses) of the client, and what is left of it |
| `201` | The `Location` of what was created |
| `503` | When the database is busy or down, with `Retry-After` when nothing was changed, and when a handler takes longer than [`WRITE_TIMEOUT`](./configuration#timeouts) |
| Versions | `Deprecation` and `Sunset` on every response of a route of a deprecated version, and `Link` to the page that explains it |
| Limits | A JSON body up to 128 KiB (`413`) that nests up to 32 arrays or objects (`400`), a form up to 10 MB |

A header that your code sets itself, such as its own `ETag`, is kept. A route that takes a larger JSON body says so:

```rust
post("/imports", handlers::create).summary("Import products").max_body(1 << 20), // 1 MiB
```

## Concurrent changes with `If-Match`

Every `200` answer to a `GET` carries an `ETag`, and so does the answer of a creation or of a change that shows the
resource. A client that sends it back in `If-Match` with a write is sure to change the version it read:

```bash
curl -X PATCH http://localhost:8000/v1/users/1 \
  -H 'Content-Type: application/json' \
  -H 'If-Match: <the ETag of the last answer>' \
  -d '{"name": "Ada Lovelace"}'
```

If another request changed the resource in between, the write answers `412` and the client reads it again before
retrying. The domains that `orbel make resource` writes do so for a change and for a delete. In a handler of your own,
take a `Precondition`, and give the check to the service, made from what the API shows of the model:

```rust
/// Changes the fields sent, unless `If-Match` names another version of the user.
pub(crate) async fn update(
    State(service): State<UserService>,
    Path(id): Path<i64>,
    precondition: Precondition,
    Json(params): Json<UpdateParams>,
) -> Result<Resource<UserResponse>> {
    let updated = service.update(id, params, precondition.on(UserResponse::from)).await?;

    Ok(Resource(updated.into()))
}
```

The service runs the check on the row that its table holds. So of two writes with the same tag, one passes and the other
answers `412`:

```rust
/// Changes the fields given, once `check` accepts what is stored.
pub(crate) async fn update(&self, id: i64, params: UpdateParams, check: Check<User>) -> Result<User, StoreError> {
    let change = |stored: &mut User| {
        check.pass(stored)?;
        *stored = params.applied_to(stored.clone());
        Ok(())
    };

    Ok(self.table.change(id, change).await?)
}
```

A write whose handler takes no `Precondition` answers `412` to every `If-Match`, before it runs: otherwise, the client
would believe that its version was checked. For the same reason, a handler that takes one and forgets the check answers
`500` when the header comes, and the log says why.

### Requiring the header

A write without `If-Match` is not checked. To refuse it, add `require_precondition` to the route:

```rust
post("/orders/{id}/pay", handlers::pay).summary("Pay an order").require_precondition(),
```

A request without the header then answers `428 Precondition Required`.

### A version of your own

A model that counts its own versions names them instead of the content. Its response is
[`Versioned`](./responses#the-version-of-a-resource), and the handler reads the version that the client saw with
`expected`:

```rust
let seen: Option<i64> = precondition.expected()?;
```

It is `None` for a request without the header, and for `If-Match: *`, which any version matches. The use case compares
the version with the stored one, on the row that it holds. [Domains in layers](./layers) shows the whole example.

The `200` of an action, such as `POST /v1/orders/7/pay`, carries the `ETag` of the new version when its
response is `Versioned`. The client sends it with its next change, without a `GET` in between. Without
`Versioned`, the answer of an action has no `ETag`: its body may not be the one that a `GET` shows.

## What Orbel leaves out

| Not answered | Why |
| --- | --- |
| `Link` headers for the pagination | The list answers `meta` (`page`, `per_page`, `total`, `last_page`) |
| `406` on `Accept` | The API speaks JSON only; RFC 9110 lets a server ignore `Accept` |
| `Last-Modified`, `Range`, `Prefer` | The strong `ETag` already validates a cache; JSON answers are not read in ranges |
| JSON Patch and JSON Merge Patch | A `PATCH` takes `application/json` with the fields to change; another type answers `415` |

## Host and production

On a server, list the names and addresses that clients call the API by in `APP_HOSTS`, without a port:

```ini
APP_HOSTS=api.example.com,10.0.0.2
```

A request to another host then answers `421`, so a page whose DNS name was rebound to your server cannot read the
API. `localhost`, `GET /health` and `GET /ready` always answer. Without `APP_HOSTS`, the API answers any host in
production, and only `localhost` in [debug](./configuration#debug-mode).

Put the API behind a proxy that provides TLS, and list it in [`TRUSTED_PROXIES`](./rate-limiting#behind-a-proxy).

## Compression and secrets

A compressed answer has a size that depends on its content. When one answer holds both a secret and a text that the
caller chose, such as a search term, an attacker who watches the sizes can guess the secret (the BREACH attack). So
never put a token, such as the CSRF token, in an answer that repeats a value of the request.
