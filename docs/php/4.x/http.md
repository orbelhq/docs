# HTTP behavior

## Introduction

Orbel follows the HTTP standards for you. This page lists what every response receives, and what Orbel leaves out
on purpose, so you know exactly what a client of your API can rely on.

## What every response gets

| Topic | Behavior |
| --- | --- |
| Errors | Problem details (RFC 9457), `application/problem+json`, described in the OpenAPI document |
| `ETag` | A strong tag on each `200` answer to `GET` and `HEAD`, where `If-None-Match` answers `304`, on a `201`, a `PUT` or a `PATCH` that shows the resource, and on a `200` to a `POST` that [names its version](#a-version-of-your-own) |
| `If-Match` | On a write, a tag that no longer matches answers `412`, see [below](#concurrent-changes-with-if-match) |
| Compression | `gzip` for a JSON or text body of 1 KB or more, when the client accepts it |
| `Cache-Control` | `no-cache`; `private, no-cache` with a token or a session cookie; `no-store` on `401` and on an answer that sets a cookie; the seconds of the route that [says so](#keeping-an-answer) |
| Security headers | `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff` |
| `401`, `405` | `WWW-Authenticate: Bearer` (RFC 6750), `Allow` with the methods of the path, and `Accept-Patch` when one of them is `PATCH` |
| `415` | On a body that is not JSON, in `application/merge-patch+json` or `application/json-patch+json`, in another charset than UTF-8, or with a `Content-Encoding` |
| `RateLimit`, `RateLimit-Policy` | The [limit](./rate-limiting#the-responses) of the client, and what is left of it |
| `201` | The `Location` of what was created |
| `503` | When the database is busy, down or too slow, with `Retry-After` when nothing was changed |
| Versions | `Deprecation` and `Sunset` on every response of a deprecated version, its errors included, and `Link` to the page that explains it |
| Limits | A JSON body up to 128 KiB (`413`) that nests up to 32 arrays or objects (`400`) |

A header that your code sets itself, such as its own `Cache-Control`, is kept. A route that takes a larger JSON body says
so:

```php
Route::post('/imports', [ImportController::class, 'create'])
    ->summary('Import products')
    ->maxBody(1_048_576); // 1 MiB
```

The server of the `Dockerfile` has a [limit of its own](./docker#going-to-production), 1 MiB by default.

## Keeping an answer

By default, a client asks again each time, and gets a `304` without a body when nothing changed. For an answer that seldom
changes, a route gives the seconds during which the client uses it without asking:

```php
Route::get('/countries', [CountryController::class, 'list'])
    ->summary('List the countries')
    ->returns(CountryResponse::class)
    ->cache(3600);
```

The answer has `Cache-Control: max-age=3600`, and `private, max-age=3600` for a request with a token or a session cookie, so
that no shared cache keeps it. A client may show the old answer until the time is over: keep it short for what changes.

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
retrying. The controllers that `orbel make resource` writes do so for `update` and `delete`. In a method of your own, ask
for the `Orbel\Http\Precondition`, tell it how the API shows the model, and give the check to the service:

```php
public function update(int $id, UpdateUserParams $params, Precondition $condition): UserResponse
{
    $check = $condition->on(UserResponse::of(...));

    return UserResponse::of($this->service->update($id, $params, $check));
}
```

The service runs it on the row that it [holds](./tables#writing), before the change. So of two
writes with the same tag, one passes and the other answers `412`. A write whose method takes no `Precondition` answers
`412` to every `If-Match` and every `If-None-Match`, before it runs: otherwise, the client would believe that its version
was checked. For the same reason, a method that takes a `Precondition` and never compares the `If-Match` sent answers a
logged `500`.

### Requiring the header

A write without `If-Match` is not checked. To refuse it, ask for the header on the route, whose method takes a
`Precondition`:

```php
Route::post('/orders/{id:uuid}/pay', [OrderController::class, 'pay'])
    ->summary('Pay an order')
    ->requirePrecondition();
```

A request without the header then answers `428 Precondition Required`.

### A version of your own

A model that counts its own versions names them instead of the content. Its response gives the version, and the service
checks it on the row that it [holds](./tables#business-rules):

```php
// in the controller
return OrderResponse::of($order)->etag($order->version);

// in the service, where $check is $condition->version(...)
return $this->entities->transaction(static function (EntityManagerInterface $store) use ($id, $check): Order {
    $order = $store->find(Order::class, $id, LockMode::PESSIMISTIC_WRITE) ?? throw self::unknown($id);
    $check($order->version);
    $order->pay();

    return $order;
});
```

[Domains in layers](./layers) shows a whole example. In such a domain, a use case may
also compare the version itself, and refuse with an error of its own. The controller gives it the number of `If-Match`
with `expectedInt`, which is `null` when any version is right. `expectedString` does so for a version that is a text:

```php
return OrderResponse::of($payOrder($id, $condition->expectedInt()));
```

## What Orbel leaves out

| Not answered | Why |
| --- | --- |
| `Link` headers for the pagination | The list answers `meta` (`page`, `per_page`, `total`, `last_page`) |
| `406` on `Accept` | The API speaks JSON only; RFC 9110 lets a server ignore `Accept` |
| `Last-Modified`, `Range`, `Prefer` | The strong `ETag` already validates a cache; JSON answers are not read in ranges |
| JSON Patch and JSON Merge Patch | A `PATCH` takes `application/json` with the fields to change; another type answers `415` |

## Host and production

On a server, list the names and addresses that clients call the API by in `APP_HOSTS`, without a port:

```dotenv
APP_HOSTS=api.example.com,10.0.0.2
```

A request to another host then answers `421`, so a page whose DNS name was rebound to your server cannot read the
API. `localhost`, `GET /health` and `GET /ready` always answer. Without `APP_HOSTS`, the API answers any host in
production, and only `localhost` in [debug](./configuration#debug-mode).

The web server in front of the API serves only your domain names and provides TLS.

## Compression and secrets

A compressed answer has a size that depends on its content. When one answer holds both a secret and a text that the
caller chose, such as a search term, an attacker who watches the sizes can guess the secret (the BREACH attack). So
never put a token, such as the CSRF token, in an answer that repeats a value of the request.
