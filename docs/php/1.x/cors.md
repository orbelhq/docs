# CORS

A browser application on another origin needs CORS headers to call the API. Register the `Cors`
middleware first, in `bootstrap/app.php`:

```php
use Orbel\Cors\Cors;

// any origin
$app->middleware(Cors::class);

// a list of origins
$app->middleware(new Cors(['https://app.example.com']));
```

It answers preflight `OPTIONS` requests itself and adds the CORS headers to every other response,
errors included, so the browser can read a `422` or a `404`.

A browser sends the session cookie to another origin only when the API allows it. Turn it on for a list
of origins, never for `*`:

```php
$app->middleware(new Cors(['https://app.example.com'], credentials: true));
```

The answers then carry `Access-Control-Allow-Credentials: true`. Unsafe requests with the cookie still
need the `X-CSRF-Token` header (see [Sessions](./sessions)).
