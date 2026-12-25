# Responses and errors

## Introduction

Every response of an Orbel API follows the same shape. A successful body is wrapped in a `data` envelope, and an
error is an RFC 9457 problem details response. Your handlers give typed values, and Orbel turns them into the
right status code and body.

## Responses

A response is the JSON your API promises. It declares the public fields, so the model can change without
breaking the clients, and a stored field that it does not declare is never sent.

### Writing responses

A response is a struct that derives `Serialize` and `JsonSchema`, in the `response.rs` of its domain. A `From` builds it
from the model:

```rust
use schemars::JsonSchema;
use serde::Serialize;

use super::account::Account;

/// The JSON of an account, without the hash of its password.
#[derive(Debug, Serialize, JsonSchema)]
pub(crate) struct AccountResponse {
    id: i64,
    email: String,
    is_admin: bool,
}

impl From<Account> for AccountResponse {
    fn from(stored: Account) -> Self {
        Self { id: stored.id, email: stored.email, is_admin: stored.is_admin }
    }
}
```

The handler gives it in a `Resource`:

```rust
Ok(Resource(service.find(id).await?.into()))
```

```json
{"data": {"id": 1, "email": "ada@example.com", "is_admin": true}}
```

JSON fields are written in `snake_case`.

### Computed fields

A field that the model does not have is computed in the `From`:

```rust
impl From<Order> for OrderResponse {
    fn from(stored: Order) -> Self {
        Self {
            id: stored.id,
            product_id: stored.product_id,
            quantity: stored.quantity,
            is_large: stored.total >= 1000.0,
            total: stored.total,
        }
    }
}
```

### The version of a resource

A `GET` carries an [`ETag`](./http#concurrent-changes-with-if-match), made from its body. A model that counts its own
versions may name them instead. Wrap its response in a `Versioned`:

```rust
/// An order, whose `ETag` is its version.
pub(crate) fn shown(order: Order) -> Versioned<Resource<OrderResponse>> {
    Versioned { version: order.version, answer: Resource(order.into()) }
}
```

The `200` of an action that returns this response, such as `POST /v1/orders/7/pay`, then carries the `ETag` of the new
version.

### Status codes

A `Resource` answers `200`. For a creation, give a `Created`, which answers `201` with a `Location` header such as
`/v1/users/3`, made from the path of the request and the `id` of the response:

```rust
Ok(Created::new(user.into()))
Ok(Created::at(format!("/v1/payments/{}", payment.id), payment.into())) // elsewhere than under the request
```

When there is nothing to send, such as after a delete, give `NoContent`, which answers `204`. For work that ends later,
give an `Accepted`, which answers `202` and says where to follow it, and when to ask again:

```rust
Ok(Accepted::new(job.into()).location("/v1/exports/9").retry_after(Duration::from_secs(5)))
```

For a header or a cookie of your own, give a tuple, as in Axum. The headers come first:

```rust
Ok(([(HeaderName::from_static("x-total"), String::from("3"))], Resource(report)))
```

## Pagination

A list takes a `Paging`, which holds the page that the client asks for with `?page=2&per_page=20`: 20 rows by default,
100 at most. A larger `per_page`, or a `page` below 1, answers `400`. The service gives a page of models, and `map`
turns each one into its response:

```rust
/// A page of the users, filtered and sorted: `?page=2&name=Ada&sort=-id`.
pub(crate) async fn list(
    State(service): State<UserService>,
    paging: Paging,
    Query(params): Query<ListParams>,
) -> Result<Page<UserResponse>> {
    Ok(service.list(paging, params).await?.map(Into::into))
}
```

The body carries the rows in `data` and the pagination in `meta`:

```json
{
  "data": [{"id": 21, "email": "grace@example.com", "name": "Grace", "active": true}],
  "meta": {"page": 2, "per_page": 20, "total": 21, "last_page": 2}
}
```

### Filtering and sorting

The filters of a list are the fields of its params, and `sort` lists the orders that it accepts:

```rust
/// How a list of users is filtered and sorted: `?name=Ada&sort=-id`.
#[derive(Debug, Deserialize, JsonSchema)]
pub(crate) struct ListParams {
    pub(crate) name: Option<String>,
    #[schemars(extend("enum" = ["id", "-id", "name", "-name"]))]
    pub(crate) sort: Option<String>,
}
```

The service gives them to its table. A filter that is `None` filters nothing:

```rust
pub(crate) async fn list(&self, paging: Paging, params: ListParams) -> Result<Page<User>, StoreError> {
    self.table.select().filter("name", params.name).sort_by(params.sort.as_deref()).paginate(paging).await
}
```

`GET /v1/users?name=Ada&sort=-id` now keeps the users with this name, newest first. A filter keeps the rows whose
field equals the value, and a `-` before a field sorts in descending order. Any other `sort` answers `422`, so only what
the params declare reaches the database.

## Errors

### Refusing in a business rule

A missing record needs no code: `find`, `change` and `delete` of a [table](./tables) give the error of a `404` by
themselves. For a rule of the business, give a `StoreError`, from the model or the service. It names no HTTP status, so
the same rule serves an endpoint, a tool and a seed:

```rust
return Err(StoreError::refused("The user is already deactivated."));
```

| Error | Answer |
| --- | --- |
| `StoreError::Refused` | `409`: the state of the resource refuses the action |
| `StoreError::NotFound` | `404` |
| `StoreError::Taken` | `422`, with the field, as the table does for a unique value |

In a handler, `?` turns a `StoreError` into its answer.

### Refusing in a handler

For a refusal of HTTP itself, a handler gives a `Problem`, with its status:

```rust
return Err(Problem::new(StatusCode::FORBIDDEN, "Admins only."));
```

Its methods add members to the problem, headers, and the error that caused it:

```rust
Err(Problem::new(StatusCode::SERVICE_UNAVAILABLE, "The bank does not answer.")
    .with_header(header::RETRY_AFTER, HeaderValue::from_static("30"))
    .with_extension("provider", "bank")
    .with_cause(error))
```

The cause stays on the server, in the log: the client only receives the status, the detail and the extra members.

### Naming a problem

A domain [in layers](./layers) has errors of its own, which know nothing of Orbel. An `impl From` says how each one is
answered, and the `match` does not compile until every error has its status:

```rust
impl From<PaymentError> for Problem {
    fn from(error: PaymentError) -> Self {
        let status = match error {
            PaymentError::Refused => StatusCode::CONFLICT,
            PaymentError::Missing => StatusCode::NOT_FOUND,
        };

        Self::new(status, error.to_string())
    }
}
```

The client reads the message of the error in `detail`. `with_type`, which takes a URI of yours and a title, helps a
client that tells several problems of one status apart.

### Problem details

Every error, from your code or from Orbel (`404`, `405`, `415`, `422`, `429`), is an RFC 9457 problem details
response, of type `application/problem+json`. Its `instance` holds the [id of the request](#request-ids):

```json
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "detail": "No user has the id 9.",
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

While the database answers but [refuses the writes](./database#changing-the-main-server), `GET /ready` stays `200` and
says it: `{"data": {"status": "ok", "database": "read_only"}}`.

An API that needs another service, such as a queue, adds its check in `src/bootstrap/app.rs`. The server then does not
start without that service, and `GET /ready` answers `503` while it is down:

```rust
.checks(ping_queue)
```

Here `ping_queue` is an async function without an argument, which gives a `Result<(), QueueError>`. The checks have 5
seconds together: beyond, the answer is `503`.
