# Validation

## Introduction

Orbel validates the input of an endpoint before your code runs. You declare the rules on the route, and a
request that breaks them never reaches the controller: the client receives a `422` response that lists every
failing field. The same rules describe the request in the [OpenAPI](./openapi) document and the input of an
[MCP tool](./mcp), so the contract is written once.

## Validation quickstart

### Declaring the rules

The `rules` method of a route accepts an array of fields. Each field has its rules, separated by a `|`:

```php
$router->post('/users', [UserController::class, 'store'])
    ->rules([
        'email' => 'required|email',
        'name' => 'required|string|max:80',
        'role' => 'in:admin,member',
        'age' => 'nullable|integer|min:18',
    ]);
```

For `POST`, `PUT`, `PATCH` and `DELETE`, the rules apply to the body of the request. For `GET`, they apply to
the query string.

### Reading the validated input

The controller asks for `Orbel\Http\Input`. It holds **only** the declared fields, so an unexpected field never
reaches your code:

```php
public function store(Input $input): ProductResource
{
    $input->all();             // every validated field
    $input->string('name');    // also int(), bool() and get()
    $input->has('role');

    return ProductResource::make($this->service->create($input));
}
```

A repository takes the input as it is, so most actions never read a field one by one.

### The validation errors

When a field fails, Orbel answers `422 Unprocessable Content`, with every failing field at once:

```json
{
  "type": "about:blank",
  "title": "Unprocessable Content",
  "status": 422,
  "detail": "The request is invalid.",
  "errors": {
    "email": ["The email field must be a valid email address."],
    "name": ["The name field is required."]
  }
}
```

## Request formats

A body is sent as `application/json`, or as `multipart/form-data` when it carries [files](./uploads). Any other
format answers `415 Unsupported Media Type`.

The values of a query string or a form are text. Orbel gives `integer`, `numeric` and `boolean` fields their
type, so `?user_id=3` reaches your code as the number `3`.

## Available validation rules

| Rule | Passes when the value |
| --- | --- |
| `required` | Is present, and neither `null` nor `""` |
| `nullable` | May be `null` |
| `string`, `integer`, `numeric`, `boolean`, `array` | Has this JSON type |
| `email` | Is a valid email address |
| `url` | Is an `http` or `https` URL |
| `date` | Is a calendar date such as `2026-12-31` |
| `datetime` | Is a date and time of RFC 3339 with its offset, such as `2026-12-31T20:00:00Z` |
| `uuid` | Is a UUID |
| `min:n`, `max:n` | Has at least or at most `n`: characters for a string, items for an array, the value for a number, KB for a file |
| `in:a,b,c` | Is one of the listed values |
| `unique:users` | Is not already used by another row of the `users` table |
| `exists:venues` | Is the id of a row of the `venues` table, such as a `venue_id` (give it `integer` too) |
| `lowercase` | Any text: it is stored, compared by `unique` and filtered in lowercase |
| `file`, `image` | Is an uploaded file; `image` checks that the content is JPEG, PNG, GIF or WebP |

### Unique values

The `unique` rule compares the field of the same name in the table. When the value is taken, the field fails with
`The email field is already taken.`:

```php
'email' => 'required|email|lowercase|unique:users',
```

On `PATCH /users/{id}`, the user being changed keeps its own email: the rule leaves out the row whose id is the `{id}`
of the path. When the path holds the id of another table, name the parameter after it, such as
`/teams/{team_id}/users`: with `{id}`, the rule would leave out the user that has the id of the team.

The rule compares the value as it is stored,
which is why the example adds `lowercase`: `Ada@example.com` and `ada@example.com` are then one address.

> [!WARNING]
> In a database, only a `UNIQUE` index guarantees a value under concurrent requests. Write one in the migration of
> every `unique` field, as [HTTP behavior](./http#storage-and-unique-values) explains.
