# CORS

## Introduction

A browser page served from another origin, such as `https://app.example.com`, may only call your API when the API
answers the CORS headers. The `Orbel\Cors\Cors` middleware answers them for you.

## Configuring CORS

Register the `Cors` middleware first, in `bootstrap/app.php`. Without arguments, it allows any origin:

```php
use Orbel\Cors\Cors;

$app->middleware(Cors::class);
```

To allow only some origins, pass them as a list:

```php
$app->middleware(new Cors(['https://app.example.com']));
```

The middleware answers the preflight `OPTIONS` requests itself, and adds the CORS headers to every other response,
the errors included, so the browser can read a `422` or a `404`.

## Credentials

A browser only sends the session cookie to another origin when the API allows it. Turn it on for a list of
origins:

```php
$app->middleware(new Cors(['https://app.example.com'], credentials: true));
```

The answers then carry `Access-Control-Allow-Credentials: true`.

## Preflight cache

A browser keeps the answer to a preflight for 10 minutes. To change that duration, give it in seconds with
`withMaxAge`:

```php
$app->middleware(new Cors(['https://app.example.com'], true)->withMaxAge(3600));
```

> [!WARNING]
> Credentials are never allowed for `*`. Unsafe requests sent with the cookie still need the `X-CSRF-Token` header,
> see [Sessions](./sessions#cookies-for-browsers).
