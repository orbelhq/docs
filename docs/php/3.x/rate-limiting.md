# Rate limiting

## Introduction

Rate limiting protects your API from a client that sends too many requests, whether by mistake or on purpose. Orbel
counts the requests of each client, by IP address, over a window of time. Every new project allows 60 requests a minute
over all its routes.

## Limiting routes

### Every route

The `throttle` method of the application, in `bootstrap/app.php`, takes the number of requests and the window, in seconds:

```php
return static fn(Application $app): Application => $app
    ->throttle(requests: 120, seconds: 60);
```

The counters live in the [cache](./cache), so every worker shares them.

### One route

A route such as a sign-in deserves a lower limit of its own. Write a [middleware](./middleware) that asks for
`Orbel\Throttle\Throttle`, and gives it another limit with `allowing`:

```php
namespace Bootstrap\Middleware;

use Orbel\Throttle\Throttle;
use Override;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\MiddlewareInterface;
use Psr\Http\Server\RequestHandlerInterface;

final readonly class SignInLimit implements MiddlewareInterface
{
    private Throttle $throttle;

    public function __construct(Throttle $throttle)
    {
        $this->throttle = $throttle->allowing(requests: 5, seconds: 60);
    }

    #[Override]
    public function process(ServerRequestInterface $request, RequestHandlerInterface $handler): ResponseInterface
    {
        return $this->throttle->process($request, $handler);
    }
}
```

Write it in `bootstrap/Middleware`, then name it on the route:

```php
Route::post('/sessions', [AccountController::class, 'signIn'])
    ->summary('Sign in')
    ->use(SignInLimit::class);
```

## The responses

Every response tells the client its limit and what is left of it, in the two headers of the current IETF draft:

```http
RateLimit-Policy: "60-per-60s";q=60;w=60
RateLimit: "60-per-60s";a=59;w=42
```

| Value | Meaning |
| --- | --- |
| `"60-per-60s"` | The name of the limit, the same in the two headers |
| `q` and `w` of `RateLimit-Policy` | The number of requests, and the window in seconds |
| `a` and `w` of `RateLimit` | The requests that are left, and the seconds until the window ends |

A route with a limit of its own lists both limits. Beyond one of them, the answer is `429 Too Many Requests`, with a
`Retry-After` header that tells the client when to try again.

## A flood of addresses

The number of clients counted one by one is bounded, so that a flood of addresses fills neither the disk nor the database.
Beyond 10,000 clients in a window, those already counted keep their own count, and the new ones share one by network: `/16`
in IPv4, `/32` in IPv6. Beyond 10,000 networks, all the others share a single count. No request passes uncounted.

## Several servers

Each server counts for itself, in its cache. Several servers count together through the database. Create the table with a
migration:

```sql
CREATE TABLE counters (id VARCHAR(64) PRIMARY KEY, hits BIGINT NOT NULL, expires_at BIGINT NOT NULL);
CREATE INDEX counters_expires_at ON counters (expires_at);
```

Then give the application its counter, `DatabaseCounter`, in `bootstrap/app.php`, before `throttle`:

```php
use Orbel\Cache\Counter;
use Orbel\Cache\DatabaseCounter;
use Orbel\Database\Database;
use Orbel\Foundation\Application;

return static function (Application $app): Application {
    $database = $app->container->make(Database::class);
    $app->container->instance(Counter::class, new DatabaseCounter($database));

    return $app->throttle(requests: 60, seconds: 60);
};
```

Each request then writes a row, and a worker [deletes](./cache#deleting-the-expired-entries) those whose window is over.
While the counter does not answer, `GET /ready` answers `503`.

For another store, write a class that implements `Orbel\Cache\Counter`. Its one method adds one to a key, keeps it for a
number of seconds and returns the new count. When it takes no new key, it throws a `CounterFullException`.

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
