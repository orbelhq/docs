# Responses and errors

## Resources

A resource turns a model into the JSON the API promises. It hides internal fields and adds computed ones.

```php
use Orbel\Http\JsonResource;

final readonly class UserResource implements JsonResource
{
    public function __construct(private User $user) {}

    public function toArray(): array
    {
        return [
            'id' => $this->user->id,
            'email' => $this->user->email,
            'display_name' => ucfirst($this->user->name),
        ];
    }
}
```

JSON fields are in `snake_case`. Every successful body uses one envelope:

```json
{"data": {"id": 1, "email": "ada@example.com", "display_name": "Ada"}}
```

## Status codes

```php
return new UserResource($user);              // 200
return Json::created(new UserResource($user)); // 201 Created
return null;                                   // 204 No Content (method declared `: null`)
```

## Pagination

A list asks for `Page`, read from `?page=2&per_page=20` (20 by default, 100 at most), and returns a
`Paginated` list:

```php
public function index(Page $page): Paginated
{
    return $this->users->paginate($page)->map(fn (User $user) => new UserResource($user));
}
```

```json
{
  "data": [{"id": 21, "email": "..."}],
  "meta": {"page": 2, "per_page": 20, "total": 53, "last_page": 3}
}
```

## Errors

Throw `Orbel\Http\HttpException` anywhere:

```php
throw new HttpException(404, 'User 9 does not exist.');
throw new HttpException(409, 'This email is taken.', ['field' => 'email']);
```

Every error, from your code or from Orbel (`404`, `405`, `415`, `422`, `429`), is an RFC 9457
problem details response with the type `application/problem+json`:

```json
{"type": "about:blank", "title": "Not Found", "status": 404, "detail": "User 9 does not exist."}
```

Any other exception becomes a `500`. Its message is shown only when `app.debug` is `true`.
