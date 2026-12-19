# Routing

Routes live in `routes/v1.php`, `routes/v2.php`...: one file per version of the API. Each file receives
`$router` and its routes are served under `/v{n}`.

```php
// routes/v1.php
use App\Users\UserController;

$router->get('/users/{id}', [UserController::class, 'show'])
    ->summary('Show a user');
$router->post('/users', [UserController::class, 'store'])
    ->summary('Create a user');
$router->patch('/users/{id}', [UserController::class, 'update']);
$router->delete('/users/{id}', [UserController::class, 'destroy']);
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
| `{id}`, `{user_id}` (any name ending in `_id`) | Digits | `int` |
| `{slug:slug}` | `my-post-2` | `string` |
| `{key:uuid}` | A UUID | `string` |
| `{name}` or `{name:string}` | Any segment | `string` |

## Methods

| Request | Answer |
| --- | --- |
| `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | The route of that method |
| `HEAD` | The `GET` route, without the body |
| `OPTIONS` | `204` with `Allow`, the methods of the path |
| Another method on a known path | `405` with `Allow` |
| An unknown path | `404` |

## Groups

```php
$router->group('admin', function ($router) {
    // GET /v1/admin/stats
    $router->get('/stats', [StatsController::class, 'index']);
});
```

## List the routes

```bash
orbel routes          # a table
orbel routes --json   # every field of each route, as JSON
```
