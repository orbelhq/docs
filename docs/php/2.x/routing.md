# Routing

## Introduction

Every endpoint of an Orbel API is declared in the routes of its domain. A route ties an HTTP method and a path to the code
that handles it, and it carries the whole contract of the endpoint: its summary, the rules of its input and the
middleware it runs. Orbel reads that contract to validate requests, to write the OpenAPI document and to expose
the endpoint to AI agents, so a route is the single place where an endpoint is described.

## Basic routing

The simplest route accepts a path and a closure. The closure returns an array, which Orbel sends as JSON:

```php
$router->get('/ping', fn (): array => ['pong' => true]);
```

### The route files

`routes/api.php` lists the domains that each version of the API serves, one line per domain. Every route of a
domain is served under the prefix of its version, so the `/users` route below answers on `/v1/users`:

```php
<?php

declare(strict_types=1);

use App\Users\Users;
use Orbel\Routing\Router;

$v1 = [
    Users::routes(...),
];

return static function (Router $router) use ($v1): void {
    $router->version(1, ...$v1);
};
```

The routes of a domain live in its `Interface` layer, such as `src/Users/Interface/UserRoutes.php`, which is where
`make:resource` and `make:api` write, and its façade gives them as `Users::routes()`:

```php
<?php

declare(strict_types=1);

namespace App\Users\Interface;

use Orbel\Routing\Router;

final class UserRoutes
{
    public static function register(Router $router): void
    {
        $router->get('/users', [UserController::class, 'index'])
            ->summary('List the users');

        $router->get('/users/{id}', [UserController::class, 'show'])
            ->summary('Show a user');

        $router->post('/users', [UserController::class, 'store'])
            ->summary('Create a user')
            ->rules(UserController::STORE);
    }
}
```

A routes function keeps the limits of any function of `orbel check`, 8 statements and 20 lines, and a file of
`routes/` calls a controller, never a service or a repository. A project may also keep a file per version,
`routes/v1.php` and the files of `routes/v1/`, which are loaded under `/v1` before `routes/api.php`. Each such file
returns a closure that receives the `Router`. Beside `routes/api.php`, Orbel loads only the files and folders named `v` followed
by a number:
`v1-draft.php` or `v02/` is ignored.

For most endpoints, the handler is a `[Controller::class, 'method']` pair. A closure fits a tiny endpoint that
needs no controller. To learn how versions live side by side, see [Versioning](./versioning).

### Available router methods

The router registers routes for each HTTP method an API needs:

```php
$router->get($path, $handler);
$router->post($path, $handler);
$router->put($path, $handler);
$router->patch($path, $handler);
$router->delete($path, $handler);
```

You never declare `HEAD` or `OPTIONS` routes yourself. A `HEAD` request is served by the `GET` route of the same
path, without the body, and Orbel answers `OPTIONS` for every known path.

> [!WARNING]
> A method and a path may only be declared once. Declaring the same route twice throws a `LogicException` when the
> application boots, so a conflict is found before the first request.

## Route parameters

A segment wrapped in braces captures a part of the path and passes it to the handler:

```php
$router->get('/users/{id}', [UserController::class, 'show']);
```

The controller method receives the parameter by name:

```php
public function show(int $id): array
{
    // ...
}
```

### Typed parameters

A parameter has a type, and a request whose segment does not match the type receives a `404`, before your code
runs. The name of a parameter chooses its type: `{id}`, and any name ending in `_id` such as `{user_id}`, only
match digits and reach your handler as an `int`. Any other name matches one segment and reaches it as a `string`.

You may name another type after a colon:

```php
$router->get('/posts/{slug:slug}', [PostController::class, 'show']);
$router->get('/files/{key:uuid}', [FileController::class, 'show']);
```

| Parameter | Matches | Reaches the handler as |
| --- | --- | --- |
| `{id}`, `{user_id}` | Digits | `int` |
| `{slug:slug}` | Lowercase words joined by dashes, such as `my-post-2` | `string` |
| `{key:uuid}` | A UUID | `string` |
| `{name}`, `{name:string}` | Any single segment | `string` |

The same types appear in the OpenAPI document, so the clients of your API see them too.

## Describing a route

Each method of the router returns the `Route` it declared. You may chain options on it to complete the contract
of the endpoint:

```php
$router->post('/users', [UserController::class, 'store'])
    ->summary('Create a user')
    ->description('Creates a user and sends back the stored record.')
    ->rules(['email' => 'required|email|unique:users', 'name' => 'required|string|max:80'])
    ->middleware(RequireSession::class)
    ->mcp();
```

| Option | Effect |
| --- | --- |
| `summary` | A one-line title, shown in OpenAPI and to MCP clients |
| `description` | A longer explanation, shown in OpenAPI and to MCP clients |
| `rules` | Validates the input before the handler runs, see [Validation](./validation) |
| `middleware` | Runs middleware for this route only, see [Middleware](./middleware) |
| `mcp` | Exposes the route as a tool of the MCP endpoint, see [MCP](./mcp) |
| `responseSchema` | The JSON schema of the response, for a closure whose return type does not tell it |

> [!TIP]
> Give every route a `summary`. It is the first thing a reader of your OpenAPI document and an AI agent see of
> the endpoint.

## Route groups

Groups share a path prefix between several routes, so you do not repeat it on each one. The `group` method
accepts the prefix and a closure that declares the routes of the group:

```php
$router->group('admin', function (Router $router): void {
    // GET /v1/admin/stats
    $router->get('/stats', [StatsController::class, 'index']);
});
```

Groups may be nested: the prefix of an inner group is added to the prefix of the outer one.

## Resource routes

A JSON resource that only stores, lists and changes records does not need a controller. The `resource` method
declares its five routes in one line, from the rules of its fields, in a function of the list of a version in
`routes/api.php`:

```php
$router->resource('products', ['name' => 'required|string|max:120', 'price' => 'required|integer|min:0']);
```

This declares `GET /products`, `GET /products/{id}`, `POST /products`, `PATCH /products/{id}` and
`DELETE /products/{id}`. You may keep only some of them with the `only` argument. [Resources in one line](./resources)
describes the whole feature.

## How requests are matched

Orbel matches the path of a request after it removes duplicate and trailing slashes, so `/v1/users/` and
`/v1//users` both reach the `/v1/users` route. When no route matches, Orbel answers with an error that follows
the HTTP specification:

| Request | Answer |
| --- | --- |
| `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | The route of that method |
| `HEAD` | The `GET` route, without the body |
| `OPTIONS` | `204` with an `Allow` header listing the methods of the path |
| Another method on a known path | `405` with an `Allow` header |
| An unknown path | `404` |

## Listing your routes

The `routes` command prints every route of the application, with its method, path, handler and summary:

```bash
orbel routes
```

When a script or an AI agent reads the list, ask for JSON instead. Each route then carries all of its fields:

```bash
orbel routes --json
```
