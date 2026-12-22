# Rate limiting

## Introduction

Rate limiting protects your API from a client that sends too many requests, whether by mistake or on purpose. The
`Orbel\Throttle\Throttle` middleware counts the requests of each client, by IP address, over a window of time. It
allows 60 requests a minute by default, and every new project registers it for all routes.

## Limiting routes

### One route

To limit a single route, such as a login, add the middleware to it:

```php
$router->post('/login', [AuthController::class, 'login'])
    ->middleware(Throttle::class);
```

### Every route

To choose your own limits for every route, register an instance in `bootstrap/app.php`. This is what a new
project does, with the `THROTTLE_REQUESTS` key of `.env`:

```php
$app = Application::create(dirname(__DIR__));
$services = $app->container;

$throttle = new Throttle($services->make(Counter::class), $services->make(TrustedProxies::class));
$app->middleware($throttle->allowing($services->make(Env::class)->int('THROTTLE_REQUESTS', 60), 60));

return $app;
```

The `allowing` method takes the number of requests and the window, in seconds, and returns a new middleware, so
one `Throttle` can give several limits: `$throttle->allowing(5, 60)` for a login route, for example. The counters
live in the [cache](./cache), so every worker shares them.

## The responses

Every response carries the `RateLimit-Limit`, `RateLimit-Remaining` and `RateLimit-Reset` headers. Beyond the
limit, the answer is `429 Too Many Requests`, with a `Retry-After` header that tells the client when to try again.

## Behind a proxy

Behind a load balancer or a proxy, every request seems to come from the proxy. List the addresses of your proxies
in the `TRUSTED_PROXIES` key of `.env`, as addresses or ranges:

```dotenv
TRUSTED_PROXIES=10.0.0.0/8,192.168.1.10
```

The address of the client is then read from `X-Forwarded-For`. Without the key, the header is never read, so a
client cannot forge its address.

The scheme of the request comes from `X-Forwarded-Proto`, for a proxy of the list only. If a proxy ends the TLS of
your API, list it: otherwise `$request->getUri()` gives `http`.
