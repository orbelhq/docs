# Responses and errors

## Introduction

Every response of an Orbel API follows the same shape. A successful body is wrapped in a `data` envelope, and an
error is an RFC 9457 problem details response. Your controllers answer typed responses, and Orbel turns them into the
right status code and body.

## Responses

A response turns a model into the JSON your API promises. It declares the public fields, so the model can change without
breaking the clients, and a stored field that it does not declare is never sent.

### Writing responses

A response extends `Orbel\Http\Response`, with one public property per field:

```php
namespace App\Users;

use Orbel\Http\Response;

/**
 * @extends Response<User>
 */
final class UserResponse extends Response
{
    public int $id;

    public string $email;

    public string $name;
}
```

The `of` method fills each property from the field of the model with the same name:

```php
return UserResponse::of($user);
```

```json
{"data": {"id": 1, "email": "ada@example.com", "name": "Ada"}}
```

JSON fields are written in `snake_case`. A date is written in UTC, `2026-12-31T20:00:00Z`, and an enum by its value.

### Computed fields

A field that the model does not have is computed in `of`:

```php
/**
 * @extends Response<Product>
 */
final class ProductResponse extends Response
{
    public int $id;

    public string $name;

    public bool $is_free;

    #[Override]
    public static function of(object $model): static
    {
        $response = parent::of($model);
        $response->is_free = $model->price === 0.0;

        return $response;
    }
}
```

### The version of a resource

A `GET` carries an [`ETag`](./http#concurrent-changes-with-if-match), made from its body. A model that counts its own
versions may name them instead, with `etag`:

```php
return OrderResponse::of($order)->etag($order->version);
```

`Created` has the same method, for the answer of a creation.

### Status codes

A response answers `200`. For a creation, return `Created`, which answers `201` with a `Location` header such as
`/v1/users/3`, taken from the `id` of the response:

```php
public function create(CreateUserParams $params): Created
{
    return new Created(UserResponse::of($this->service->create($params)));
}
```

The type `Created` does not say what it holds, so the route does, with
`->returns(UserResponse::class)`. A method that returns nothing, such as a delete, answers `204 No Content`.

What was created may live elsewhere than under the path of the request. Then give its path:

```php
return new Created(PaymentResponse::of($payment), location: '/v1/payments/' . $payment->id);
```

### Work that ends later

A long work, such as an export, starts in the request and ends after it. Return `Orbel\Http\Accepted`, which answers `202`
with the path where the client reads how the work goes, and the seconds to wait before it asks:

```php
public function create(CreateExportParams $params): Accepted
{
    $export = $this->service->start($params);

    return new Accepted(ExportResponse::of($export), '/v1/exports/' . $export->id, 5);
}
```

The path is sent in `Location` and the seconds in `Retry-After`. Both may be left out. The route names the response, as for
a creation: `->returns(ExportResponse::class)`. Orbel has no queue: your service hands the work to the one that you chose.

## Pagination

A list asks for `Orbel\Data\PageRequest`, which Orbel reads from `?page=2&per_page=20`: 20 rows by default, 100 at most.
The service gives a `Page` of models, and `map` turns each one into its response:

```php
/**
 * @return Page<UserResponse>
 */
public function list(PageRequest $page, ListUsersParams $params): Page
{
    return $this->service->list($page, $params)->map(UserResponse::of(...));
}
```

The body carries the rows in `data` and the pagination in `meta`:

```json
{
  "data": [{"id": 21, "email": "grace@example.com", "name": "Grace"}],
  "meta": {"page": 2, "per_page": 20, "total": 21, "last_page": 2}
}
```

As for a creation, the route names the response: `->returns(UserResponse::class)`.

### Filtering and sorting

The filters of a list are the fields of its params, and `sort` lists the orders that it accepts:

```php
final class ListUsersParams extends Params
{
    #[Max(80)]
    public ?string $name = null;

    #[OneOf('id', '-id', 'name', '-name')]
    public string $sort = 'id';
}
```

The service hands them to its table as they are:

```php
/**
 * @return Page<User>
 */
public function list(PageRequest $page, ListUsersParams $params): Page
{
    return $this->table->paginate($page, $params);
}
```

`GET /v1/users?name=Ada&sort=-id` now keeps the users with this name, newest first. A filter keeps the rows whose
field equals the value, a filter that is null keeps them all, and a `-` before a field sorts in descending order. Any
other `sort` answers `422`, so only what the params declare reaches the database.

## Errors

### Refusing in a business rule

A missing record needs no code: `find`, `update`, `change` and `delete` of a [table](./tables) answer `404` by themselves.
For a rule of the business, throw an error of `Orbel\Domain`, from the model or the service. It names no HTTP status, so
the same rule serves an endpoint, a tool and a command:

```php
throw new RefusedException('The user is already deactivated.');
```

| Error | Answer |
| --- | --- |
| `RefusedException('...')` | `409`: the state of the resource refuses the action |
| `NotFoundException('...')` | `404` |
| `TakenException('email')` | `422`, with the field, as the table does for a unique value |

### Refusing in a controller

For a refusal of HTTP itself, a controller or a middleware throws an `Orbel\Http\HttpException`, with its status:

```php
throw new HttpException(403, 'Admins only.');
```

Extra members of the problem, headers and the exception that caused the error are added with chained calls:

```php
throw new HttpException(503, 'The bank does not answer.')
    ->headers(['Retry-After' => '30'])
    ->extensions(['provider' => 'bank'])
    ->causedBy($error);
```

The cause stays on the server: the client only receives the status, the detail and the extra members.

### Naming a problem

A domain [in layers](./layers) throws errors of its own, which know nothing of Orbel. The `problems` method of the
application says how each one is answered, with a status from `400` to `499`, or with a `Problem` that has its own `type`
and `title`:

```php
$app->problems([
    OrderNotFound::class => 404,
    OrderClosed::class => new Problem(409, 'https://example.com/problems/order-closed', 'The order is closed'),
]);
```

The client reads the message of the error in `detail`. A class also answers for those that extend it. Each class is listed
once: a second answer for the same one stops the start.

### Problem details

Every error, from your code or from Orbel (`404`, `405`, `415`, `422`, `429`), is an RFC 9457 problem details
response, of type `application/problem+json`:

```json
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "detail": "Nothing in users has the id 9.",
  "instance": "urn:orbel:request:9f2c1ab3e4d5f607"
}
```

The `instance` ends with the [id of the request](#request-ids), the one to search in the log.

Any other exception becomes a `500`, and so does a PHP warning. Its message is only shown when
[debug mode](./configuration#debug-mode) is on.

## Request IDs

Every response carries an `X-Request-Id` header. When the client sends a safe id, of up to 64 letters, digits,
`.`, `_` or `-`, Orbel keeps it. Otherwise, it creates a random one. A controller may ask for it by its type,
`Orbel\Http\RequestId`:

```php
public function show(int $id, RequestId $requestId): UserResponse
```

The id also ends every line that the request writes in the log, yours included: see
[Finding a bug](./logging#finding-a-bug).

## Health

Two addresses tell a load balancer or a container how the API is. They run before every middleware, so they are never
throttled, nor asked for a session:

| Address | Answers |
| --- | --- |
| `GET /health` | `200` while the process runs, with `{"data": {"status": "ok"}}` |
| `GET /ready` | `200` while the database and your own checks answer too, `503` otherwise |

While the database answers and refuses the writes, as [during a failover](./database#when-the-main-server-changes),
`GET /ready` stays `200`, since the reads go on, and answers
`{"data": {"status": "ok", "database": "read_only"}}`.

An API may need more than its database. Say so in `bootstrap/app.php`, with a function that throws when the service does
not answer. Orbel gives it the services that it names by their type:

```php
return static fn(Application $app): Application => $app
    ->checks(static fn(PaymentGateway $payments) => $payments->ping());
```

While one of them throws, `GET /ready` answers `503` and the load balancer sends no request to this instance.
