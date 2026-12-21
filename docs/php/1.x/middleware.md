# Middleware

## Introduction

Middleware inspect and filter the requests that reach your application. A middleware may refuse a request that
has no session, limit how often a client calls the API, or add a header to every response. Orbel middleware are
standard PSR-15 classes, so any PSR-15 middleware works too.

## Defining middleware

The `make:middleware` command creates a middleware in `src/Http`:

```bash
orbel make:middleware RequireAdmin
```

A middleware implements `process`. It either throws an error, or hands the request to the next handler. This one
only lets administrators through:

```php
final readonly class RequireAdmin implements MiddlewareInterface
{
    public function process(
        ServerRequestInterface $request,
        RequestHandlerInterface $handler,
    ): ResponseInterface
    {
        $session = $request->getAttribute(Session::class);
        $admin = $session instanceof Session
            && $session->get('role') === 'admin';

        if (!$admin) {
            throw new HttpException(403, 'Admins only.');
        }

        return $handler->handle($request);
    }
}
```

To hand an object to the controller, store it as a request attribute named after its class. The controller then
receives it by type.

## Registering middleware

### Assigning middleware to routes

To run a middleware for one route, add it with the `middleware` method of the route:

```php
$router->get('/me', [AccountController::class, 'me'])
    ->middleware(RequireSession::class);
```

Route middleware run after the route is matched, before the validation and the controller.

### Global middleware

To run a middleware for every request, register it in `bootstrap/app.php`:

```php
$app = Application::create(dirname(__DIR__));
$app->middleware(Cors::class, Throttle::class);

return $app;
```

Global middleware run before the route is matched, so they see every response, the errors included (`404`, `405`,
`422`).

> [!TIP]
> A middleware given by its class name is built by the container, so it may ask for any service in its
> constructor. Pass an instance instead when you need to choose its options.
