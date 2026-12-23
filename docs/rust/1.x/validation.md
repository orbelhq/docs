# Validation

## Introduction

Orbel validates the input of an endpoint before your code runs. You write the input as a struct: its fields are what the
client sends, and their types and attributes are the rules. A request that breaks them never reaches the handler: the
client receives a `422` response that lists every wrong field. The same struct describes the request in the
[OpenAPI](./openapi) document and the input of an [MCP tool](./mcp), so the contract is written once.

## Validation quickstart

### Writing the params

The inputs of a domain are in its `params.rs`, a struct per route. [serde](https://serde.rs) reads the values, and the
attributes of [schemars](https://docs.rs/schemars) hold the rules:

```rust
use schemars::JsonSchema;
use serde::Deserialize;

/// What a request that creates a user must give.
#[derive(Debug, Deserialize, JsonSchema)]
pub(crate) struct CreateParams {
    #[schemars(length(max = 254), email)]
    pub(crate) email: String,
    #[schemars(length(min = 1, max = 80))]
    pub(crate) name: String,
}
```

The argument of the handler says where the values come from:

| Argument | Where the values come from |
| --- | --- |
| `Path(id): Path<i64>` | The path, `/users/{id}` |
| `Query(params): Query<ListParams>` | The query string, `?sort=-id` |
| `Json(params): Json<CreateParams>` | The body, a JSON object |
| `Form(params): Form<CreateParams>` | The body, a form with its [files](./uploads) |

A field is required, unless its type is an `Option`.

### Reading the validated input

The handler names the struct in its last argument, and gives it to the service. Nothing else declares it, neither the
route nor a configuration:

```rust
/// Creates a user, and answers 201 with its location.
pub(crate) async fn create(
    State(service): State<UserService>,
    Json(params): Json<CreateParams>,
) -> Result<Created<UserResponse>> {
    Ok(Created::new(service.create(params).await?.into()))
}
```

The struct holds **only** the declared fields, so an unexpected field never reaches your code. The service turns it into
a model, with values of its own:

```rust
impl From<CreateParams> for User {
    fn from(params: CreateParams) -> Self {
        Self {
            // The table gives the id.
            id: 0,
            email: params.email.to_lowercase(),
            name: params.name,
            active: true,
        }
    }
}
```

### The validation errors

When a field fails, Orbel answers `422 Unprocessable Content`, with every wrong field at once:

```json
{
  "type": "about:blank",
  "title": "Unprocessable Content",
  "status": 422,
  "detail": "The request is invalid.",
  "instance": "urn:orbel:request:dda33d73-8094-4b2f-bfda-f5e6666d12d0",
  "errors": {
    "email": ["The email field must be a valid email address."],
    "name": ["The name field is required."]
  }
}
```

## The fields that a change sends

A `PATCH` changes only the fields that it sends. Each field of its struct is an `Option`, which is `None` when the
client left it out:

```rust
/// What a change of a user may give: only the fields sent change.
#[derive(Debug, Deserialize, JsonSchema)]
pub(crate) struct UpdateParams {
    #[schemars(length(max = 254), email)]
    pub(crate) email: Option<String>,
    #[schemars(length(min = 1, max = 80))]
    pub(crate) name: Option<String>,
}
```

A field that is sent keeps its rules. The service writes the model with the fields given and the stored values of the
others:

```rust
impl UpdateParams {
    /// The user with the fields given.
    fn applied_to(self, stored: User) -> User {
        User {
            id: stored.id,
            email: self.email.map_or(stored.email, |email| email.to_lowercase()),
            name: self.name.unwrap_or(stored.name),
            active: stored.active,
        }
    }
}
```

### Fields that a client may clear

A `null` is refused for an `Option`. A field that a client may clear is a `Patch`, with `#[serde(default)]`:

```rust
#[serde(default)]
#[schemars(length(max = 20))]
pub(crate) phone: Patch<String>,
```

`{"phone": "+225 01"}` sets the phone, `{"phone": null}` clears it, and `{}` keeps it. In the model, the field is an
`Option<String>`, and its column accepts `NULL`. The service writes `phone: self.phone.or(stored.phone)`.

## Available types

| Field | What a client sends |
| --- | --- |
| `String`, `i64`, `f64`, `bool` | This type of JSON: `"5"` is not an integer |
| `u16`, `u32`... | An integer from 0 that fits in this type |
| `orbel::DateTime` | A date and time of RFC 3339 with its offset, such as `2026-12-31T20:00:00Z` |
| An enum that derives `Deserialize` and `JsonSchema` | The name of one of its variants |
| `Vec<String>`, `Vec<i64>`... | A list |
| A struct, `Vec<LineParams>` | An object, a list of objects |
| `Option<T>` | A value, or nothing |
| `Patch<T>` | A value, `null` or nothing |
| `Upload`, `Image` | A [file](./uploads), in a `Form` |

A query string is text, so its values are read as the type of the field: `?user_id=3` reaches your code as the number
`3`. An empty value, `?name=`, counts as left out.

## Available rules

The `schemars` attribute lists the rules, separated by commas:

| Rule | Passes when the value |
| --- | --- |
| `length(min = 1, max = 80)` | Has this size: the characters of a text, the count of a list |
| `range(min = 1, max = 100)` | Is a number between these bounds |
| `email` | Is a valid email address |
| `url` | Is a URL |
| `regex(pattern = "^[A-Z]{3}$")` | Matches this pattern |
| `extend("format" = "date")` | Is a calendar date such as `2026-12-31`. `uuid` and `date-time` are formats too |
| `extend("enum" = ["draft", "published"])` | Is one of these texts |

> [!TIP]
> Give every text and every list a `max`. A client then never sends more than what your database and your code
> expect.

### Lists and nested objects

An order holds several lines, each with fields of its own. Write the line as a struct too, and make a list of it:

```rust
/// What a request that places an order must give.
#[derive(Debug, Deserialize, JsonSchema)]
pub(crate) struct PlaceOrderParams {
    #[schemars(length(min = 1, max = 80))]
    pub(crate) customer: String,
    #[schemars(length(min = 1, max = 50))]
    pub(crate) lines: Vec<OrderLineParams>,
}

/// What it orders of one product. The price of a unit is in cents.
#[derive(Debug, Deserialize, JsonSchema)]
pub(crate) struct OrderLineParams {
    #[schemars(length(min = 1, max = 80))]
    product: String,
    #[schemars(range(min = 1, max = 1000))]
    quantity: u32,
    #[schemars(range(max = 100_000_000))]
    unit_price: u32,
}
```

An error names the path of its field: `{"errors": {"lines.0.quantity": ["The lines.0.quantity field must be at least
1."]}}`.

### Unique values

A value that only one row may have, such as an email, is a rule of what is stored. Give its column a
[`UNIQUE` constraint](./tables#unique-fields), and the second user with the same email receives a `422`:

```json
{"errors": {"email": ["The email field is already taken."]}}
```

The value is compared as it is stored, which is why the service above writes the email in lowercase: `Ada@example.com`
and `ada@example.com` are then one address.

### Values of another resource

That a product exists is a rule of the business, so the service reads it: `products.find(params.product_id).await?`
gives the error of a `404` when it does not.

## Rules of your own

A rule on the value itself that the attributes do not have, such as the format of a code, is a type that checks itself.
serde builds it from the text, and the client reads its message:

```rust
/// A code that does not start with 0.
#[derive(Debug, Deserialize, JsonSchema)]
#[serde(try_from = "String")]
#[schemars(with = "String")]
pub(crate) struct Code(String);

impl TryFrom<String> for Code {
    type Error = &'static str;

    fn try_from(code: String) -> Result<Self, Self::Error> {
        if code.starts_with('0') { Err("The code must not start with 0.") } else { Ok(Self(code)) }
    }
}
```

Such a type is built once the other rules of the request hold, so its error comes alone.

A rule of the business does not belong there. Write it in the model or in the service, which refuses with a
[`StoreError`](./responses#refusing-in-a-business-rule). The same rule then holds for a request, a seed and a test.
