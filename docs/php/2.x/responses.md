# Responses and errors

## Introduction

Every response of an Orbel API follows the same shape. A successful body is wrapped in a `data` envelope, and an
error is an RFC 9457 problem details response. Your controllers return resources, and Orbel turns them into the
right status code and body.

## Resources

A resource turns a model into the JSON your API promises. It hides internal fields and adds computed ones, so the
model can change without breaking the clients.

### Writing resources

A resource extends `Orbel\Http\Resource` and only writes `toArray`. Inside it, `$this->email` reads the field of
the model, and `$this->model` is the model itself:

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

The `@extends Resource<User>` line tells PHPStan which model the resource wraps, so `$this->email` is typed.
Reading a field the model does not have throws an error.

### Returning resources

A controller returns a resource with `make`. JSON fields are written in `snake_case`, and every successful body
uses the same envelope:

```php
return UserResource::make($user);
```

```json
{"data": {"id": 1, "email": "ada@example.com", "display_name": "Ada"}}
```

The status code follows the request: `200` for most requests, and `201 Created` for a `POST`. A `POST` that
returns a resource with an `id` also receives a `Location` header, such as `/v1/users/3`. An action that returns
nothing, such as a delete, answers `204 No Content`.

## Pagination

A list asks for `Page`, which Orbel reads from `?page=2&per_page=20`: 20 rows by default, 100 at most. The
`collection` method wraps the page that the service returns and keeps its pagination:

```php
public function index(Page $page, Input $input): Paginated
{
    return UserResource::collection($this->service->list($page, $input));
}
```

The response carries the rows in `data` and the pagination in `meta`:

```json
{
  "data": [{"id": 21, "email": "..."}],
  "meta": {"page": 2, "per_page": 20, "total": 53, "last_page": 3}
}
```

The `collection` method also accepts a plain list of models: `UserResource::collection($users)`.

### Filtering and sorting

To filter a list, declare its filters as rules of its route, and `sort` with the columns it accepts:

```php
$router->get('/users', [UserController::class, 'index'])
    ->rules([
        'role' => 'in:admin,member',
        'sort' => 'in:id,-id,name,-name',
    ]);
```

The controller hands the validated input to the service, which hands it to the repository as it is:

```php
// src/Users/Application/UserService.php
public function list(Page $page, Input $query): Paginated
{
    return $this->repository->paginate($page, $query);
}
```

`GET /v1/users?role=admin&sort=-id` now keeps the administrators, newest first. A filter keeps the rows whose
field equals the value, and a `-` before a column sorts in descending order. Any other value answers `422`, so only
what the route declares reaches the storage.

## Errors

### Throwing errors

A missing record needs no code: the `get`, `update` and `delete` methods of a repository answer `404` by
themselves. For any other error, throw an `Orbel\Http\HttpException` from anywhere in your code:

```php
throw new HttpException(409, 'Email taken.');
```

Extra members of the problem, headers and the exception that caused the error are added with chained calls:

```php
throw new HttpException(401, 'Sign in.')
    ->headers(['WWW-Authenticate' => 'Bearer'])
    ->extensions(['realm' => 'api'])
    ->causedBy($error);
```

The cause stays on the server: the client only receives the status, the detail and the extra members.

### Problem details

Every error, from your code or from Orbel (`404`, `405`, `415`, `422`, `429`), is an RFC 9457 problem details
response, of type `application/problem+json`:

```json
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "detail": "User 9 does not exist."
}
```

Any other exception becomes a `500`. Its message is only shown when [debug mode](./configuration#debug-mode) is
on.

## Request IDs

Every response carries an `X-Request-Id` header. When the client sends a safe id, of up to 64 letters, digits,
`.`, `_` or `-`, Orbel keeps it. Otherwise, it creates a random one. A controller may ask for it:

```php
public function show(int $id, RequestId $requestId): UserResource
```

With debug on, the server also writes one line per request in the log, without the query string:

```text
2026-12-21 19:40:01 INFO GET /v1/users 200 3.1 ms {"request_id":"9f2c1ab3e4d5f607"}
```

The id also ends every line that the request writes in the log, yours included: see
[Finding a bug](./logging#finding-a-bug).

## Health

`GET /health` answers `200` with `{"data": {"status": "ok"}}`. It runs before every middleware, so a load
balancer or a container check is never throttled, nor asked for a session.
