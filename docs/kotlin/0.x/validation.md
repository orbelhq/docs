# Validation

## Introduction

Orbel validates the input of an endpoint before your code runs. You write the input as a `@Serializable` class: its
properties are what the client sends, with their types and their rules. A request that breaks them never reaches the
controller: the client receives a `422` response that lists every wrong field. The same class describes the request in
the [OpenAPI](./openapi) document, so the contract is written once.

## Validation quickstart

### Writing the params

The inputs of a domain are in its params file, a class per route:

```kotlin
import com.orbelhq.orbel.validation.Email
import com.orbelhq.orbel.validation.Max
import com.orbelhq.orbel.validation.Min
import kotlinx.serialization.Serializable

/** What a request that creates a user must give. */
@Serializable
data class CreateUserParams(
    @Email @Max(254) val email: String,
    @Min(1) @Max(80) val name: String,
)
```

The method of the route says where the values come from:

| Method | Where the values come from |
| --- | --- |
| `GET`, `DELETE` | The query string, `?sort=-id` |
| `POST`, `PUT`, `PATCH` | The body, a JSON object |

A property is required, unless it has a default value. `inStock` in Kotlin is `in_stock` in JSON and in the query.

### Reading the validated input

The controller takes the class as an argument, and gives it to the service:

```kotlin
suspend fun create(params: CreateUserParams): Created<UserResponse> = Created(service.create(params).toResponse())
```

`params` holds **only** the declared fields, so an unexpected field never reaches your code. The service makes the model
from it, with values of its own when it needs some:

```kotlin
suspend fun create(params: CreateUserParams): User = table.create(User(params.email.lowercase(), params.name))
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

A `PATCH` changes only the fields that it sends. In its class, `null` means "keep it":

```kotlin
/** What a change of a user may give: only the fields sent change. */
@Serializable
data class UpdateUserParams(
    @Email @Max(254) val email: String? = null,
    @Min(1) @Max(80) val name: String? = null,
)
```

A field that is sent keeps its rules. The service takes the value sent, or the one that is stored, with `or`:

```kotlin
it.copy(
    email = params.email?.lowercase().or(it.email),
    name = params.name.or(it.name),
)
```

### Fields that a client may clear

For a field that may be empty, `null` is a value like any other. Its type is then `Sent`, which tells a field left out
from one sent as `null`:

```kotlin
/** What a change of a post may give: only the fields sent change. */
@Serializable
data class UpdatePostParams(
    @Min(1) @Max(80) val title: String? = null,
    @Max(80) val subtitle: Sent<String?> = Sent.Nothing,
)
```

```kotlin
it.copy(title = params.title.or(it.title), subtitle = params.subtitle.or(it.subtitle))
```

`{"subtitle": "Hi"}` sets the subtitle, `{"subtitle": null}` clears it, and `{}` keeps it. In the model, the property is
a `String?`, and its column accepts `NULL`.

## Available types

| Type | What a client sends |
| --- | --- |
| `String`, `Int`, `Long`, `Double`, `Boolean` | This type of JSON: `"5"` is not an integer |
| `Instant`, of `kotlin.time` | A date and time with its offset, such as `2026-12-31T20:00:00Z` |
| `Uuid`, of `kotlin.uuid` | A UUID |
| An `enum class` | The name of one of its values |
| A `value class`, such as `UserId` | The value that it holds |
| `List<String>` | A list |
| Another `@Serializable` class, a `List` of it | An object, a list of objects |

A query string is text, so its values are read as the type of the property: `?user_id=3` reaches your code as a `UserId`.
An empty value, `?name=`, counts as left out.

## Available rules

A rule is an annotation of `com.orbelhq.orbel.validation`. Orbel writes the sentence of each one for the client:

| Rule | Passes when the value |
| --- | --- |
| `@Min(1)`, `@Max(80)` | Has at least or at most this size: the characters of a text, the value of a number, the count of a list |
| `@Email` | Is a valid email address |
| `@Url` | Is an `http` or `https` URL |
| `@Pattern("[A-Z]{3}")` | Matches this pattern, whole |
| `@OneOf("id", "-id")` | Is one of these texts |
| `@MultipleOf(5)` | Is a multiple of this number |

> [!TIP]
> Give every text and every list a `@Max`. A client then never sends more than what your database and your code
> expect.

### Lists and nested objects

An order holds several lines, each with fields of its own. Write the line as a class too, and make a list of it:

```kotlin
/** What a request that places an order must give. */
@Serializable
data class PlaceOrderParams(
    @Min(1) @Max(80) val customer: String,
    @Min(1) @Max(50) val lines: List<LineParams>,
)

@Serializable
data class LineParams(
    @Min(1) @Max(80) val product: String,
    @Min(1) @Max(1000) val quantity: Int,
    /** In cents. */
    @Min(0) @Max(100_000_000) val unitPrice: Long,
)
```

An error names the path of its field: `{"errors": {"lines.0.quantity": ["The lines.0.quantity field must be at least
1."]}}`.

### Unique values

A value that only one row may have, such as an email, is a rule of what is stored. Name the property when the service
opens its [table](./tables#unique-fields), and the second user with the same email receives a `422`:

```json
{"errors": {"email": ["The email field is already taken."]}}
```

The value is compared as it is stored, which is why the service above calls `lowercase()`: `Ada@example.com` and
`ada@example.com` are then one address.

### Values of another resource

That a product exists is a rule of the business, so the service reads it: `products.find(params.productId)` throws
the error of a `404` when it does not.

## Rules of your own

A rule on the input itself, such as the format of a code, belongs to its class. Write it with `require`, in `init`:

```kotlin
@Serializable
data class CodeParams(
    val code: String,
) {
    init {
        require(!code.startsWith("0")) { "The code must not start with 0." }
    }
}
```

It runs once every field is right on its own. The client receives a `422`, whose `detail` is your message.

A rule of the business does not belong there. Write it in the model or in the service, which refuses with a
[`Refusal`](./responses#refusing-in-a-business-rule). The same rule then holds for a request, a seed and a test.
