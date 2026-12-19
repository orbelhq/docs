# Middleware

Middleware are standard PSR-15 classes. They run around a request: authentication, rate limiting,
CORS, headers.

## For one route

```php
$router->get('/me', [AccountController::class, 'me'])
    ->middleware(RequireSession::class);
```

Route middleware run after the route is matched, and before validation and the controller.

## For every route

Register global middleware in `bootstrap/app.php`:

```php
$app = Application::create(dirname(__DIR__));
$app->middleware(Cors::class, Throttle::class);

return $app;
```

Global middleware run before the route is matched and see every response, errors included (`404`,
`405`, `422`).

A class name is built by the container, so a middleware can ask for any service in its constructor.
Pass an instance to choose its options.

## Write one

```bash
orbel make:middleware RequireAdmin   # src/Http/RequireAdmin.php
```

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

To hand an object to the controller, store it as a request attribute named after its class:
the controller receives it by type.
