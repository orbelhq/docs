# Routing

## Introduction

Every endpoint of an Orbel API is declared in the routes of its domain. A route ties an HTTP method and a path to the
method of a controller that answers it. Orbel reads the types of that method to validate requests, to write the OpenAPI
document and to expose the endpoint to AI agents, so an endpoint is described once.

## Basic routing

A route is a value. The routes of a domain are a list, which the `all` method of its routes class gives:

```php
namespace App\Users;

use Orbel\Routing\Group;
use Orbel\Routing\Route;

final class UserRoutes
{
    /**
     * @return list<Route|Group>
     */
    public static function all(): array
    {
        return [
            Route::get('/users', [UserController::class, 'list'])
                ->summary('List the users')
                ->returns(UserResponse::class),
            Route::get('/users/{id:int}', [UserController::class, 'show'])
                ->summary('Show a user'),
            Route::post('/users', [UserController::class, 'create'])
                ->summary('Create a user')
                ->returns(UserResponse::class),
        ];
    }
}
```

### Where the routes are

Orbel finds the domains by themselves: it serves each folder of `src/` that has one of these files at its root.

| File | Gives |
| --- | --- |
| `src/Users/UserRoutes.php` | The routes of a flat domain, with `UserRoutes::all()` |
| `src/Users/UserV2Routes.php` | What the domain answers from [version 2](./versioning) on |
| `src/Orders/OrderModule.php` | The routes of a domain [in layers](./layers#the-module), with `OrderModule::routes($app)` |

Every route is served under the prefix of its version, so the `/users` route above answers on `/v1/users`. `orbel routes`
lists them all. A folder whose controller nothing serves stops the start, with a message that names it.

What every domain shares is in `bootstrap/app.php`, where the application takes these calls:

| Call | Effect |
| --- | --- |
| `versions(2)` | Opens the versions of the API, from 1 to this one, see [Versioning](./versioning). Version 1 alone needs no call |
| `deprecate(1, '2027-01-01', '2027-07-01')` | Announces the end of a version |
| `deprecationLink(1, 'https://...')` | Links the page that explains it |
| `routes([...])` | Serves routes outside every version, such as the webhook of a provider |
| `use(...)` | Runs [middleware](./middleware) around every route |
| `throttle(requests: 60, seconds: 60)` | Limits the requests of each client, see [Rate limiting](./rate-limiting) |
| `services([...])` | Says which class answers an [interface](./configuration#choosing-a-service) |
| `problems([...])` | Says how [errors of your own](./responses#naming-a-problem) are answered |
| `checks(...)` | Adds to `GET /ready` what the API needs [besides its database](./responses#health) |

### Available methods

`Route` has a method for each HTTP method an API needs:

```php
Route::get($path, $handler);
Route::post($path, $handler);
Route::put($path, $handler);
Route::patch($path, $handler);
Route::delete($path, $handler);
```

The handler is a `[Controller::class, 'method']` pair. A tiny endpoint that needs no controller may take a closure, whose
array is sent as JSON:

```php
Route::get('/ping', static fn(): array => ['pong' => true]);
```

You never declare `HEAD` or `OPTIONS` routes yourself. A `HEAD` request is served by the `GET` route of the same
path, without the body, and Orbel answers `OPTIONS` for every known path.

> [!NOTE]
> The routes are checked when the application starts. A path declared twice, or a handler that asks for something that no
> request can give, stops the start with a message that names the route, so the mistake is found before the first request.

## Route parameters

A segment wrapped in braces captures a part of the path and passes it to the handler:

```php
Route::get('/users/{id:int}', [UserController::class, 'show']);
```

The method of the controller receives the parameter by its name:

```php
public function show(int $id): UserResponse
{
    return UserResponse::of($this->service->find($id));
}
```

A parameter has one of three types, and a request whose segment does not match it receives a `404`, before your code
runs:

| Parameter | Matches | Reaches the handler as |
| --- | --- | --- |
| `{id:int}` | An integer from 0, written without a leading zero | `int` |
| `{key:uuid}` | A UUID | `string` |
| `{slug}` | Any single segment | `string` |

The same types appear in the OpenAPI document, so the clients of your API see them too.

## Describing a route

Each method of `Route` returns a route. You may chain options on it to complete the contract of the endpoint:

```php
Route::post('/users', [UserController::class, 'create'])
    ->summary('Create a user')
    ->returns(UserResponse::class)
    ->requireSession()
    ->mcp();
```

| Option | Effect |
| --- | --- |
| `summary` | What the endpoint does, shown in OpenAPI and to MCP clients |
| `returns` | The response that a page, a creation or an `Accepted` holds, which the type of the method cannot say |
| `requireSession` | Answers `401` without a valid [session](./sessions) |
| `requirePrecondition` | Answers `428` to a write without [`If-Match`](./http#requiring-the-header) |
| `cache` | Lets the client keep the answer of a `GET` for some seconds, see [Keeping an answer](./http#keeping-an-answer) |
| `idempotent` | Runs a request once, however many times it is sent, see [Idempotent requests](./idempotency) |
| `header` | Describes a header of the response in OpenAPI: `->header('X-Total', 'How many rows')` |
| `use` | Runs [middleware](./middleware) around this route only |
| `maxBody` | The largest body, JSON or form, in bytes: `->maxBody(1_048_576)` for 1 MiB. JSON stops at 128 KiB by default |
| `mcp` | Exposes the route as a tool of the [MCP](./mcp) endpoint |

The input has no option: the handler names its [class of params](./validation) by its type.

> [!TIP]
> Give every route a `summary`. It is the first thing a reader of your OpenAPI document and an AI agent see of
> the endpoint.

## Route groups

A group shares a prefix, a session or middleware between several routes, so you write them once. It is one element of the
list of a domain:

```php
return [
    Route::get('/products', [ProductController::class, 'list'])
        ->summary('List the products')
        ->returns(ProductResponse::class),
    Route::group('/products/{id:int}')->requireSession()->routes([
        Route::patch('', [ProductController::class, 'update'])->summary('Change a product'),
        Route::delete('', [ProductController::class, 'delete'])->summary('Delete a product'),
    ]),
];
```

Groups may be nested: the prefix and the middleware of the outer group come first.

## How requests are matched

A text of a path wins over a parameter, whatever the order of the list: `/users/me` is never taken for `/users/{name}`.
When no route matches, Orbel answers with an error that follows the HTTP specification:

| Request | Answer |
| --- | --- |
| `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | The route of that method |
| `HEAD` | The `GET` route, without the body |
| `OPTIONS` | `204` with an `Allow` header listing the methods of the path |
| Another method on a known path | `405` with an `Allow` header |
| An unknown path | `404` |

## Listing your routes

The `routes` command prints every route of the application, with its method, path, version, handler and summary:

```bash
orbel routes
```

When a script or an AI agent reads the list, ask for JSON instead. Each route then carries the schema of its input:

```bash
orbel routes --json
```
