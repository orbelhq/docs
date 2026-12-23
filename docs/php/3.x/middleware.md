# Middleware

## Introduction

Middleware inspect and filter the requests that reach your application. A middleware may refuse a request that
has no session, limit how often a client calls the API, or add a header to every response. Orbel middleware are
standard PSR-15 classes, so any PSR-15 middleware works too.

## Defining middleware

A middleware implements `process`. It either throws an error, or hands the request to the next handler. Write yours in
`bootstrap/Middleware`. This one only lets administrators through:

```php
namespace Bootstrap\Middleware;

use Orbel\Http\HttpException;
use Orbel\Session\Session;
use Override;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\MiddlewareInterface;
use Psr\Http\Server\RequestHandlerInterface;

final readonly class RequireAdmin implements MiddlewareInterface
{
    #[Override]
    public function process(ServerRequestInterface $request, RequestHandlerInterface $handler): ResponseInterface
    {
        $session = $request->getAttribute(Session::class);
        $isAdmin = $session instanceof Session && ($session->values['role'] ?? null) === 'admin';

        return $isAdmin
            ? $handler->handle($request)
            : throw new HttpException(403, 'Admins only.');
    }
}
```

To hand an object to the controller, add it to the request under its class,
`$request->withAttribute(Client::class, $client)`. The controller then receives it by its type.

> [!WARNING]
> A worker keeps a middleware between two requests. Never store the data of a request in one of its properties.

A middleware of `bootstrap/Middleware` is technical: `orbel check` refuses there the storage and the services of a domain.
One that needs them, such as a middleware that finds the client of an API key, goes in the folder of its domain, for
example `src/Clients/SignClient.php`.

## Registering middleware

### Around some routes

To run a middleware around one route, add it with the `use` method of the route:

```php
Route::get('/stats', [StatsController::class, 'show'])
    ->summary('Show the numbers of the day')
    ->requireSession()
    ->use(RequireAdmin::class);
```

For several routes, a [group](./routing#route-groups) writes it once:

```php
Route::group('/admin')->requireSession()->use(RequireAdmin::class)->routes([
    Route::get('/stats', [StatsController::class, 'show'])->summary('Show the numbers of the day'),
]);
```

They run after the route is found, in the order that you write them, before the validation and the controller.

### Around every route

To run a middleware for every request, register it in `bootstrap/app.php`, the first one outermost:

```php
return static fn(Application $app): Application => $app
    ->use(Cors::class)
    ->throttle(requests: 60, seconds: 60);
```

These run before the route is found, so they see every response, the errors included (`404`, `405`, `422`).

> [!TIP]
> A middleware given by its class name is built by the container, so it may ask for any service in its
> constructor. Pass an instance instead when you need to choose its options, as in
> `->use(new Cors(['https://app.example.com']))`.
