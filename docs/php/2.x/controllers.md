# Controllers

## Introduction

A controller holds the endpoints of one domain. The `UserController` of a project handles the requests that read,
create and change users, and the routes of the domain only point to its methods. A controller lives in the `Interface`
layer of its module, such as `src/Users/Interface`, next to the resource it returns, and calls the use cases of
the module in its service.

## Writing controllers

### Basic controllers

A controller is a `final readonly` class. Each public method is an endpoint:

```php
namespace App\Users\Interface;

use App\Users\Application\UserService;

final readonly class UserController
{
    public function __construct(private UserService $service) {}

    public function show(int $id): UserResource
    {
        return UserResource::make($this->service->find($id));
    }
}
```

Once the class exists, point a route to its method:

```php
$router->get('/users/{id}', [UserController::class, 'show']);
```

The `find` method of `UserService` answers `404` by itself when the user does not exist, so the action fits
on one line.

To create an empty controller in its module folder, use the `make:controller` command:

```bash
orbel make:controller Order   # src/Orders/Interface/OrderController.php
```

## Dependency injection

### Constructor injection

The container builds every controller. Declare the services a controller needs in its constructor, and the
container builds them in turn: there is no provider and no configuration to write.

### Method injection

Orbel fills each parameter of a controller method, by name or by type, in this order:

1. A route parameter of the same name: `{id}` gives `int $id`.
2. `Input`: the validated input, see [Validation](./validation).
3. `ServerRequestInterface`: the PSR-7 request.
4. A request attribute named after its class, such as the `Session` that `RequireSession` stores.
5. `Page`: the requested page of a list, see [Pagination](./responses#pagination).
6. Any class, built by the container: the service of the module, `Cache`, `LoggerInterface` and your own services.
7. The default value of the parameter.

## Return values

A controller always returns a **resource**, never a model. The resource is the public JSON contract of the API,
so the model can change without breaking the clients. Orbel chooses the response from what the method returns:

| Return | Response |
| --- | --- |
| A `Resource` or `Paginated` | `200` with `{"data": ...}` |
| A `Resource`, from a `POST` | `201` with `{"data": ...}` and `Location: /v1/users/3` |
| Nothing, from a `void` method | `204 No Content` |
| A `ResponseInterface` | Sent as it is |
| An array, from a closure or an action | `200` with `{"data": ...}` around the array, `201` from a `POST`, as for a ping or an upload |

To learn how to write a resource, see [Responses and errors](./responses).
