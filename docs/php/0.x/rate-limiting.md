# Rate limiting

The `Orbel\Throttle\Throttle` middleware limits each client, by IP address, to a number of requests per
window. It allows 60 requests per minute by default.

```php
// one route
$router->post('/login', [AuthController::class, 'login'])
    ->middleware(Throttle::class);
```

```php
// every route, with your own limits, in bootstrap/app.php
$cache = $app->container()->make(Cache::class);

$app->middleware(new Throttle($cache, requests: 120, seconds: 60));
```

Every response carries the `RateLimit-Limit`, `RateLimit-Remaining` and `RateLimit-Reset` headers.
Beyond the limit, the answer is `429 Too Many Requests` with `Retry-After`.

Counters live in the [cache](./cache), shared by every worker.
