# Controllers

A controller is a `final readonly` class in its domain folder. Each public method is an endpoint.

```php
namespace App\Users;

final readonly class UserController
{
    public function __construct(private UserRepository $users) {}

    public function show(int $id): UserResource
    {
        return UserResource::make($this->users->get($id));
    }
}
```

`get()` answers `404` by itself when the user does not exist, so the action fits on one line.

## Arguments

Orbel fills each parameter of a method, by name or by type, in this order:

1. A route parameter of the same name: `{id}` gives `int $id`.
2. `Input`: the validated input (see [Validation](./validation)).
3. `ServerRequestInterface`: the PSR-7 request.
4. A request attribute named after its class, such as `Session` behind `RequireSession`.
5. `Page`: the requested page of a list (see [Responses](./responses#pagination)).
6. Any class, built by the container: repositories, `Database`, `Cache`, `LoggerInterface`, your services.
7. The default value of the parameter.

The constructor works the same way: declare the services a controller needs and the container builds
them. There is no provider and no configuration to write.

## Return values

A controller always returns a **resource**, never a model: the resource is the public JSON contract of
the API, so the model can change without breaking clients.

| Return | Response |
| --- | --- |
| A `Resource` or `Paginated` | `200` with `{"data": ...}` |
| A `Resource`, from a `POST` | `201` with `{"data": ...}` and `Location: /v1/users/3` |
| Nothing (a `void` action) | `204 No Content` |
| A `ResponseInterface` | Sent as is |

Create an empty controller with `orbel make:controller Order` (`src/Orders/OrderController.php`).
