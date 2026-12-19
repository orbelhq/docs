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

For `POST`, `PUT`, `PATCH` and `DELETE`, the rules apply to the JSON body; for `GET`, to the query
string. A body must be sent as `application/json`, otherwise the answer is `415`.

## Rules

| Rule | Passes when the value |
| --- | --- |
| `required` | Is present |
| `nullable` | May be `null` |
| `string`, `integer`, `numeric`, `boolean`, `array` | Has this JSON type |
| `email` | Is a valid email address |
| `min:n`, `max:n` | Has at least / at most `n` (characters for a string, items for an array, value for a number) |
| `in:a,b,c` | Is one of the listed values |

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
