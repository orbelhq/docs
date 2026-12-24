# Responses and errors

## Introduction

Every response of an Orbel API follows the same shape. A successful body is wrapped in a `data` envelope, and an
error is an RFC 9457 problem details response. Your controllers give typed values, and Orbel turns them into the
right status code and body.

## Responses

A response is the JSON your API promises. It declares the public fields, so the model can change without
breaking the clients, and a stored field that it does not declare is never sent.

### Writing responses

A response is a `@Serializable` class, in the response file of its domain, with the function that makes it from the
model:

```kotlin
import kotlinx.serialization.Serializable

/** The JSON of an account, without the hash of its password. */
@Serializable
data class AccountResponse(
    val id: AccountId,
    val email: String,
    val role: String,
)

fun Account.toResponse(): AccountResponse = AccountResponse(id, email, role)
```

The controller returns it, and Orbel wraps it:

```json
{"data": {"id": 1, "email": "ada@example.com", "role": "member"}}
```

JSON fields are written in `snake_case`: the property `isActive` is the field `is_active`.

### Computed fields

A field that the model does not have is computed by the same function:

```kotlin
fun Purchase.toResponse(): PurchaseResponse =
    PurchaseResponse(id, userId, productId, quantity, total, isLarge = total >= 1000)
```

### The version of a resource

A `GET` carries an [`ETag`](./http#concurrent-changes-with-if-match), made from its body. A model that counts its own
versions may name them instead. Its response then implements `Versioned`:

```kotlin
/** The JSON of an order, whose `ETag` is its version. The amounts are in cents. */
@Serializable
data class OrderResponse(
    val id: Uuid,
    val customer: String,
    val status: String,
    val total: Long,
    override val version: Long,
) : Versioned
```

The `200` of an action that returns this response, such as `POST /v1/orders/{id}/pay`, then carries the `ETag` of the
new version.

### Status codes

A response answers `200`, and a method that returns nothing answers `204 No Content`. For a creation, return `Created`,
which answers `201` with a `Location` header such as `/v1/users/3`, made from the path of the request and the `id` of the
value:

```kotlin
Created(user.toResponse())
Created(payment.toResponse(), "/v1/payments/${payment.id.value}") // elsewhere than under the request
```

For work that ends later, return `Accepted`. It answers `202` and says where to follow the work, and when to ask again:

```kotlin
Accepted(job.toResponse(), "/v1/exports/9", retryAfter = 5.seconds)
```

For a header or a cookie of your own, return a `Reply`:

```kotlin
Reply(report, "X-Total" to "3")
```

## Pagination

A list takes a `PageRequest`, which holds the page that the client asks for with `?page=2&per_page=20`: 20 rows
by default, 100 at most. A larger `per_page`, or a `page` below 1, answers `400`. The service gives a page of models, and
`map` turns each one into its response:

```kotlin
/** A page of the users, filtered and sorted: `?name=Ada&sort=-id`. */
suspend fun list(
    page: PageRequest,
    params: ListUsersParams,
): Page<UserResponse> = service.list(page, params).map(User::toResponse)
```

The body carries the rows in `data` and the pagination in `meta`:

```json
{
  "data": [{"id": 21, "email": "grace@example.com", "name": "Grace", "is_active": true}],
  "meta": {"page": 2, "per_page": 20, "total": 21, "last_page": 2}
}
```

### Filtering and sorting

The filters of a list are the properties of its params, and `sort` lists the orders that it accepts:

```kotlin
/** How a list of users is filtered and sorted: `?name=Ada&sort=-id`. */
@Serializable
data class ListUsersParams(
    val name: String? = null,
    @OneOf("id", "-id", "name", "-name") val sort: String = "id",
)
```

The service gives them to its table. `eqIfSent` filters nothing when the value is `null`:

```kotlin
suspend fun list(
    page: PageRequest,
    params: ListUsersParams,
): Page<User> =
    table.paginate(page) {
        User::name eqIfSent params.name
        sort(params.sort)
    }
```

`GET /v1/users?name=Ada&sort=-id` now keeps the users with this name, newest first. A filter keeps the rows whose
field equals the value, and a `-` before a field sorts in descending order. Any other `sort` answers `422`, so only what
the params declare reaches the database.

## Errors

### Refusing in a business rule

A missing record needs no code: `find`, `update` and `delete` of a [table](./tables) throw the error of a `404` by
themselves. For a rule of the business, throw a `Refusal`, from the model or the service. It names no HTTP status, so the
same rule serves an endpoint and a seed:

```kotlin
throw Refusal("The user is already deactivated.")
```

The errors of `com.orbelhq.orbel.domain` have these answers:

| Error | Answer |
| --- | --- |
| `Refusal` | `409`: the state of the resource refuses the action |
| `MissingRow`, thrown by a table | `404` |
| `TakenValue`, thrown by a table | `422`, with the field, for a unique value |
| `WriteConflict`, thrown by the database | `409`: a constraint refused the write |

### Refusing in a controller

For a refusal of HTTP itself, a controller throws an `HttpProblem`, with its status, and its headers after the message:

```kotlin
throw HttpProblem(403, "Admins only.")
throw HttpProblem(401, "Wrong email or password.", "WWW-Authenticate" to "Bearer")
```

To add members to the problem, write a class of your own:

```kotlin
/** Refuses a request while the bank of the client is down. */
class BankDown(
    private val bank: String,
) : HttpProblem(ProblemType(503), "The bank does not answer.") {
    override val extensions: Map<String, JsonElement> get() = mapOf("bank" to JsonPrimitive(bank))
}
```

### Naming a problem

A domain [in layers](./layers) throws errors of its own, which know nothing of Orbel. `app.problems` says how each one
is answered, with a status alone, or with a title and a type. When the errors are a `sealed class`, the compiler asks for
all of them:

```kotlin
app.problems<OrderError> { error ->
    when (error) {
        is OrderNotFound -> ProblemType(404)
        is OrderClosed -> ProblemType(409, "The order is closed")
        is OrderChanged -> ProblemType(412)
    }
}
```

The client reads the message of the error in `detail`. The `title`, and a `type`, a URI of yours, help a client that
tells several problems of one status apart.

### Problem details

Every error, from your code or from Orbel (`404`, `405`, `415`, `422`, `429`), is an RFC 9457 problem details
response, of type `application/problem+json`. Its `instance` holds the [id of the request](#request-ids):

```json
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "detail": "Nothing in users has the id 9.",
  "instance": "urn:orbel:request:605b89bd-6eb8-49cb-8204-fd28afeefb3d"
}
```

Any other error becomes a `500`. Its message is only shown when [debug mode](./configuration#debug-mode) is on.

## Request IDs

Every response carries an `X-Request-Id` header. When the client sends a safe id, of up to 64 letters, digits,
`.`, `_` or `-`, Orbel keeps it. Otherwise, it creates a random one. The log carries the same id: see
[Finding a bug](./logging#finding-a-bug).

## Health

Two addresses tell a load balancer or a container how the API is. They run before every middleware, so they are never
throttled, nor asked for a session:

| Address | Answers |
| --- | --- |
| `GET /health` | `200` while the process runs, with `{"data": {"status": "ok"}}` |
| `GET /ready` | `200` while the database answers too, `503` otherwise |

An API that needs another service, such as a queue, adds its check in `bootstrap/App.kt`. The server then does not start
without that service, and `GET /ready` answers `503` while the block throws:

```kotlin
checks { queue.ping() }
```
