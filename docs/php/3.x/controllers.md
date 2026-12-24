# Controllers

## Introduction

A controller holds what answers the endpoints of one domain. A `UserController` handles the requests that
read, create and change users, and the routes of the domain only point to its methods. It knows HTTP and nothing of the
storage: each method calls the service of the domain, and gives its result as a response.

## Writing controllers

A controller is a `final readonly` class. Each public method answers an endpoint:

```php
namespace App\Users;

final readonly class UserController
{
    public function __construct(private UserService $service) {}

    public function show(int $id): UserResponse
    {
        return UserResponse::of($this->service->find($id));
    }
}
```

Once the class exists, point a route to its method:

```php
Route::get('/users/{id:int}', [UserController::class, 'show'])->summary('Show a user');
```

The `find` method of the service answers `404` by itself when the user does not exist, so the method fits on one line.

### The usual methods

The controllers that `orbel make resource` writes have the same five methods, and yours may add verbs of the business,
such as `deactivate`:

| Method | Route |
| --- | --- |
| `list` | `GET /users` |
| `show` | `GET /users/{id:int}` |
| `create` | `POST /users` |
| `update` | `PATCH /users/{id:int}` |
| `delete` | `DELETE /users/{id:int}` |
| `deactivate` | `POST /users/{id:int}/deactivate` |

## Reading the request

A method asks for what it reads by its type, and Orbel gives it:

| Parameter | What it holds |
| --- | --- |
| `int $id`, `string $slug` | The parameter of the path with the same name |
| `CreateUserParams $params` | The input, already checked, see [Validation](./validation) |
| `PageRequest $page` | The page of a list, see [Pagination](./responses#pagination) |
| `Precondition $condition` | The `If-Match` header of a write, see [Concurrent changes](./http#concurrent-changes-with-if-match) |
| `Session $session` | The session, behind [`requireSession`](./sessions) |
| `ServerRequestInterface $request` | The PSR-7 request |
| `RequestId $requestId` | The [id of the request](./responses#request-ids) |
| Any other class | What a [middleware](./middleware) put in the request under this class, or a service |

A parameter that no request can give stops the start of the application, with the name of the route.

### Services

The container builds every controller. A service that every method uses goes in the constructor, as `UserService` above.
A service that one method uses, such as the log, is a parameter of that method:

```php
public function create(CreateUserParams $params, LoggerInterface $log): Created
{
    $user = $this->service->create($params);
    $log->info('User {id} created', ['id' => $user->id]);

    return new Created(UserResponse::of($user));
}
```

The container builds the services in turn from the types of their own constructors: there is no provider and no
configuration to write. An interface alone needs a line, which [names its class](./configuration#choosing-a-service).

## Return values

A controller answers a **response**, never a model. The response is the public JSON contract of the API, so the model can
change without breaking the clients. What the method returns decides the status:

| Return | Answer |
| --- | --- |
| `UserResponse` | `200` with `{"data": {...}}` |
| `Page<UserResponse>` | `200` with `data` and `meta` |
| `Created` | `201` with `{"data": {...}}` and `Location: /v1/users/3` |
| `Accepted` | `202`, for a [work that ends later](./responses#work-that-ends-later) |
| Nothing, `void` | `204 No Content` |
| A PSR-7 `ResponseInterface` | Sent as it is |

To learn how to write a response, see [Responses and errors](./responses).
