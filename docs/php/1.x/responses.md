# Responses and errors

## Resources

A resource turns a model into the JSON the API promises. It hides internal fields and adds computed ones.
It extends `Orbel\Http\Resource` and only writes `toArray()`: `$this->email` reads the field of the
model, and `$this->model` is the model itself.

```php
use Orbel\Http\Resource;

/**
 * @extends Resource<User>
 */
final class UserResource extends Resource
{
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'email' => $this->email,
            'display_name' => ucfirst($this->name),
        ];
    }
}
```

The `@extends Resource<User>` line tells PHPStan which model the resource wraps, so `$this->email` is
typed. Reading a field the model does not have throws an error.

JSON fields are in `snake_case`. Every successful body uses one envelope:

```json
{"data": {"id": 1, "email": "ada@example.com", "display_name": "Ada"}}
```

## Status codes

```php
return UserResource::make($user); // 200, or 201 Created for a POST
```

A `POST` that returns a resource with an `id` also gets `Location`, such as `/v1/users/3`.

An action that returns nothing (`void`), such as a delete, answers `204 No Content`.

## Pagination

A list asks for `Page`, read from `?page=2&per_page=20` (20 by default, 100 at most), and wraps the page
of the repository with `collection()`, which keeps the pagination:

```php
public function index(Page $page): Paginated
{
    return UserResource::collection($this->users->paginate($page));
}
```

`collection()` also takes a plain list of models: `UserResource::collection($users)`.

### Filter and sort

Declare the filters of a list as rules of its route, and `sort` with the columns it accepts. The
repository takes the validated input as is:

```php
$router->get('/users', [UserController::class, 'index'])
    ->rules([
        'role' => 'in:admin,member',
        'sort' => 'in:id,-id,name,-name',
    ]);

public function index(Page $page, Input $input): Paginated
{
    $users = $this->users->paginate($page, $input);

    return UserResource::collection($users);
}
```

`GET /v1/users?role=admin&sort=-id` keeps the admins, newest first. A filter keeps the rows whose
field equals the value; `-` before a column sorts in descending order. Any other value answers
`422`, so only what the route declares reaches the storage.

```json
{
  "data": [{"id": 21, "email": "..."}],
  "meta": {"page": 2, "per_page": 20, "total": 53, "last_page": 3}
}
```

## Errors

A missing record needs no code: the repository's `get()`, `update()` and `delete()` answer `404`. For any
other error, throw `Orbel\Http\HttpException` anywhere:

```php
throw new HttpException(409, 'Email taken.', ['field' => 'email']);
```

Every error, from your code or from Orbel (`404`, `405`, `415`, `422`, `429`), is an RFC 9457
problem details response with the type `application/problem+json`:

```json
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "detail": "User 9 does not exist."
}
```

Any other exception becomes a `500`. Its message is shown only when `app.debug` is `true`.

## Request ID

Every response carries an `X-Request-Id` header. When the client sends a safe id (up to 64 letters,
digits, `.`, `_` or `-`), Orbel keeps it; otherwise it creates a random one. A controller can ask for it:

```php
public function show(int $id, RequestId $requestId): UserResource
```

With `APP_DEBUG=true`, the server also writes one line per request on `stderr`, without the query
string:

```
19:40:01 GET /v1/users 200 3.1 ms 9f2c1ab3e4d5f607
```

## Health

`GET /health` answers `200` with `{"data": {"status": "ok"}}`. It runs before every middleware, so a
load balancer or a container check is never throttled nor asked for a session.
