# Validation

## Introduction

Orbel validates the input of an endpoint before your code runs. You write the input as a class: its properties are the
fields, their types and their attributes are the rules. A request that breaks them never reaches the controller: the
client receives a `422` response that lists every wrong field. The same class describes the request in the
[OpenAPI](./openapi) document and the input of an [MCP tool](./mcp), so the contract is written once.

## Validation quickstart

### Writing the params

The input of an endpoint extends `Orbel\Validation\Params`, in the folder of its domain:

```php
namespace App\Users;

use Orbel\Validation\Email;
use Orbel\Validation\Lowercase;
use Orbel\Validation\Max;
use Orbel\Validation\Min;
use Orbel\Validation\Params;

class CreateUserParams extends Params
{
    #[Email, Lowercase, Max(254)]
    public string $email;

    #[Min(1), Max(80)]
    public string $name;

    #[Max(20)]
    public ?string $phone = null;
}
```

A property without a default value is required. One with a default value may be left out, and a type that allows null,
such as `?string`, takes `null`.

### Reading the validated input

The controller names the class by its type, and gives it to the service. Nothing else declares it, neither the route nor
a configuration:

```php
public function create(CreateUserParams $params): Created
{
    return new Created(UserResponse::of($this->service->create($params)));
}
```

The object holds **only** the declared fields, each with its type, `$params->email`, so an unexpected field never reaches
your code. It is also the list of its fields, which a [model](./tables#writing) takes as it is, or beside values of your own:

```php
$this->entities->fill(new User(), $params);
$this->entities->fill(new User(), [...$params, 'active' => true]);
```

For `POST`, `PUT` and `PATCH`, the fields are read from the body of the request. For `GET` and `DELETE`, they are read
from the query string.

### The validation errors

When a field fails, Orbel answers `422 Unprocessable Content`, with every wrong field at once:

```json
{
  "type": "about:blank",
  "title": "Unprocessable Content",
  "status": 422,
  "detail": "The request is invalid.",
  "errors": {
    "email": ["The email field must be a valid email address."],
    "name": ["The name field is required."]
  },
  "instance": "urn:orbel:request:9f2c1ab3e4d5f607"
}
```

## The fields that a change sends

A `PATCH` changes only the fields that it sends. The `#[Partial]` attribute says so, and the class inherits the fields and
the rules of the creation:

```php
use Orbel\Validation\Partial;

#[Partial]
final class UpdateUserParams extends CreateUserParams {}
```

Every field may then be left out. One that is sent keeps its rules, and `fill` changes it alone.

## Available types

| Property | What a client sends |
| --- | --- |
| `string`, `int`, `float`, `bool` | This type of JSON: `"5"` is not an integer |
| `DateTimeImmutable` | A date and time of RFC 3339 with its offset, such as `2026-12-31T20:00:00Z` |
| A backed enum | One of its values |
| `array` with `#[ListOf('string')]` | A list of texts; `int`, `float`, `bool`, an enum or `DateTimeImmutable` work too |
| `array` with `#[ListOf(OrderLineParams::class)]` | A list of objects, whose class extends `Params` |
| Another class that extends `Params` | An object |
| `UploadedFileInterface` | A [file](./uploads): the body is then a form, `multipart/form-data` |

A query string is text, so its values are read as the type of the property: `?user_id=3` reaches your code as the number
`3`.

## Available rules

A rule is an attribute of the `Orbel\Validation` namespace:

| Rule | Passes when the value |
| --- | --- |
| `#[Min(1)]`, `#[Max(80)]` | Has at least or at most this size: the characters of a text, the value of a number, the count of a list, the KB of a file |
| `#[Email]` | Is a valid email address |
| `#[Url]` | Is an `http` or `https` URL |
| `#[Uuid]` | Is a UUID |
| `#[Date]` | Is a calendar date such as `2026-12-31`, on a `string` |
| `#[OneOf('draft', 'published')]` | Is one of these values |
| `#[Lowercase]` | Is any text: it is stored, compared and filtered in lowercase |
| `#[Image]` | Is an uploaded JPEG, PNG, GIF or WebP image, read from its content |

> [!TIP]
> Give every text and every list a `#[Max]`. A client then never sends more than what your database and your code
> expect.

### Lists and nested objects

An order holds several lines, each with fields of its own. Write the line as params too, and name it in `#[ListOf]`:

```php
final class OrderLineParams extends Params
{
    public int $product_id;

    #[Min(1), Max(100)]
    public int $quantity;
}

final class CreateOrderParams extends Params
{
    /** @var list<OrderLineParams> */
    #[ListOf(OrderLineParams::class), Min(1), Max(50)]
    public array $lines;
}
```

An error names the path of its field: `{"errors": {"lines.0.quantity": ["The lines.0.quantity field must be at least 1."]}}`.

### Unique values

A value that only one row may have, such as an email, is a rule of what is stored. The service looks for it and throws a
[`TakenException`](./tables#unique-values), and the second user with the same email receives a `422`:

```json
{"errors": {"email": ["The email field is already taken."]}}
```

The value is compared as it is stored, which is why the example above adds `#[Lowercase]`: `Ada@example.com` and
`ada@example.com` are then one address.

### Values of another resource

That a venue exists is a rule of the business, so the service reads it: `$this->venues->find($params->venue_id)` answers
`404` by itself when it does not.

## Writing a rule

A rule of your own is an attribute that implements `Orbel\Validation\Rule`. `refusal` says what the value must be, or
gives null when it is right, and `schema` describes the rule in the OpenAPI document:

```php
namespace App\Orders;

use Attribute;
use Orbel\Validation\Rule;
use Override;

#[Attribute(Attribute::TARGET_PROPERTY)]
final readonly class CountryCode implements Rule
{
    private const string PATTERN = '^[A-Z]{2}$';

    #[Override]
    public function refusal(mixed $value): ?string
    {
        return is_string($value) && preg_match('/' . self::PATTERN . '/D', $value) === 1
            ? null
            : 'must be a country code such as CI';
    }

    #[Override]
    public function schema(string $type): array
    {
        return ['pattern' => self::PATTERN];
    }
}
```

Use it as any other rule:

```php
#[CountryCode]
public string $country;
```

The client then reads `The country field must be a country code such as CI.`
