# Validation

Rules are declared on the route. A request that breaks them never reaches the controller.

```php
$router->post('/users', [UserController::class, 'store'])
    ->rules([
        'email' => 'required|email',
        'name' => 'required|string|max:80',
        'role' => 'in:admin,member',
        'age' => 'nullable|integer|min:18',
    ]);
```

For `POST`, `PUT`, `PATCH` and `DELETE`, the rules apply to the body; for `GET`, to the query
string. A body is sent as `application/json`, or as `multipart/form-data` when it carries
[files](./uploads); anything else answers `415`. The values of a query string or a form are text:
`integer`, `numeric` and `boolean` fields get their type (`?user_id=3` gives `3`).

## Rules

| Rule | Passes when the value |
| --- | --- |
| `required` | Is present |
| `nullable` | May be `null` |
| `string`, `integer`, `numeric`, `boolean`, `array` | Has this JSON type |
| `email` | Is a valid email address |
| `url` | Is an `http` or `https` URL |
| `date` | Is a calendar date such as `2026-12-31` |
| `datetime` | Is a date and time of RFC 3339 with its offset, such as `2026-12-31T20:00:00Z` |
| `uuid` | Is a UUID |
| `min:n`, `max:n` | Has at least / at most `n` (characters for a string, items for an array, value for a number, KB for a file) |
| `in:a,b,c` | Is one of the listed values |
| `unique:users` | Is not already used by another row of the `users` table |
| `exists:venues` | Is the id of a row of the `venues` table, such as a `venue_id` (give it `integer` too) |
| `lowercase` | Any text: it is stored, compared by `unique` and filtered in lowercase |
| `file`, `image` | Is an uploaded file; `image` checks the content is JPEG, PNG, GIF or WebP |

`unique` compares the field of the same name: `'email' => 'required|email|unique:users'` answers
`The email field is already taken.` On `PATCH /users/{id}`, the user being changed keeps its own
email. It compares the value as stored: add `lowercase` to an email so that `Ada@example.com` and
`ada@example.com` are one address, and write a `UNIQUE` index in the migration (see
[HTTP behavior](./http#storage-and-unique-values)).

## The `422` response

Every failing field is listed at once:

```json
{
  "type": "about:blank",
  "title": "Unprocessable Content",
  "status": 422,
  "errors": {
    "email": ["The email field must be a valid email address."],
    "name": ["The name field is required."]
  }
}
```

## Reading the input

The controller asks for `Orbel\Http\Input`. It holds **only** the declared fields, so an unexpected
field never reaches your code:

```php
public function store(Input $input): ProductResource
{
    $input->all();             // every validated field
    $input->string('name');    // also int(), bool(), get()
    $input->has('role');

    return ProductResource::make($this->products->create($input)); // takes the input as is
}
```

The same rules describe the request body in [OpenAPI](./openapi) and the input of an [MCP tool](./mcp).
