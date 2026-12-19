# Routing

Routes live in `routes/v1.php`, `routes/v2.php`...: one file per version of the API. Each file receives
`$router` and its routes are served under `/v{n}`.

```php
// routes/v1.php
use App\Users\UserController;

$router->get('/users/{id:int}', [UserController::class, 'show'])->summary('Show a user');
$router->post('/users', [UserController::class, 'store'])->summary('Create a user');
$router->patch('/users/{id:int}', [UserController::class, 'update']);
$router->delete('/users/{id:int}', [UserController::class, 'destroy']);
```

The methods are `get`, `post`, `put`, `patch` and `delete`. A `HEAD` request uses the `GET` route.
The handler is a `[Controller::class, 'method']` pair, or a closure for a tiny endpoint.

## Route options

Every option follows the route:

| Option | Effect |
| --- | --- |
| `->summary('Show a user')` | One-line title, used by OpenAPI and MCP |
| `->description('...')` | Longer explanation, used by OpenAPI and MCP |
| `->rules([...])` | Validates the input (see [Validation](./validation)) |
| `->middleware(RequireSession::class)` | Runs middleware for this route only (see [Middleware](./middleware)) |
| `->mcp()` | Exposes the route as an MCP tool (see [MCP](./mcp)) |

## Typed parameters

| Type | Matches | Reaches the controller as |
| --- | --- | --- |
| `{id:int}` | Digits | `int` |
| `{slug:slug}` | `my-post-2` | `string` |
| `{id:uuid}` | A UUID | `string` |
| `{name}` or `{name:string}` | Any segment | `string` |

A path that matches no route gets a `404`; a path that exists with another method gets a `405` with the
`Allow` header.

## Groups

```php
$router->group('admin', function ($router) {
    $router->get('/stats', [StatsController::class, 'index']); // GET /v1/admin/stats
});
```

## List the routes

```bash
./orbel routes          # a table
./orbel routes --json   # method, path, version, handler, summary, rules and mcp of each route
```
