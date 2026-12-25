# Responses and errors

## Introduction

Every response of an Orbel API follows the same shape. A successful body is wrapped in a `data` envelope, and an
error is an RFC 9457 problem details response. Your handlers answer typed responses, and Orbel turns them into the
right status code and body.

## Responses

A response turns a model into the JSON your API promises. It declares the public fields, so the model can change without
breaking the clients, and a stored field that it does not declare is never sent.

### Writing responses

A response is a struct with a `json` tag per field, in the `response.go` of its domain. `NewResponse` fills it from the
model:

```go
package accounts

// Response is the JSON of an account, without the hash of its password.
type Response struct {
	ID    int    `json:"id"`
	Email string `json:"email"`
	Role  string `json:"role"`
}

// NewResponse is what the API shows of an account.
func NewResponse(account Account) Response {
	return Response{ID: account.ID, Email: account.Email, Role: account.Role}
}
```

```json
{"data": {"id": 1, "email": "ada@example.com", "role": "admin"}}
```

JSON fields are written in `snake_case`. While the model and the response have the same fields, a conversion is enough,
`return Response(user)`, and the compiler asks you to choose as soon as one of them changes.

### Computed fields

A field that the model does not have is computed in `NewResponse`:

```go
// NewResponse is what the API shows of an order.
func NewResponse(order Order) Response {
	return Response{
		ID: order.ID, UserID: order.UserID, ProductID: order.ProductID, Quantity: order.Quantity, Total: order.Total,
		IsLarge: order.Total >= 1000,
	}
}
```

### The version of a resource

A `GET` carries an [`ETag`](./http#concurrent-changes-with-if-match), made from its body. A model that counts its own
versions may name them instead, with a `ResourceVersion` method on its response:

```go
// ResourceVersion is the ETag of the order.
func (r Response) ResourceVersion() string {
	return strconv.Itoa(r.version)
}
```

The `200` of an action that returns this response, such as `POST /v1/orders/7/pay`, then carries the `ETag` of the new
version.

### Status codes

A response answers `200`. For a creation, return `orbel.Created`, which answers `201` with a `Location` header such as
`/v1/users/3`, made from the path of the request and the `id` of the response:

```go
return orbel.Created[Response]{Body: NewResponse(user)}, err
```

A method that returns `orbel.None`, such as a delete, answers `204 No Content`. For work that ends later, return
`orbel.Accepted`, which answers `202` and says where to follow it, and when to ask again:

```go
return orbel.Accepted[Response]{Body: export, Location: "/v1/exports/9", RetryAfter: 5 * time.Second}, nil
```

For any other status, or for a header or a cookie of your own, return an `orbel.Response`:

```go
return orbel.Response[Response]{Body: report, Header: http.Header{"X-Total": {"3"}}}, nil
```

## Pagination

A list gives a `store.Page`, and `r.Page()` is the page that the client asks for with `?page=2&per_page=20`: 20 rows by
default, 100 at most. A larger `per_page`, or a `page` below 1, answers `400`. The service gives a page of models, and
`store.MapPage` turns each one into its response:

```go
// List answers a page of the users, filtered and sorted: ?page=2&name=Ada&sort=-id.
func (h *Handler) List(r *orbel.Request, in ListParams) (store.Page[Response], error) {
	page, err := h.service.List(r.Context(), r.Page(), in)

	return store.MapPage(page, NewResponse), err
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

```go
// ListParams are how a list of users is filtered and sorted: ?name=Ada&sort=-id.
type ListParams struct {
	Name string `query:"name"`
	Sort string `query:"sort" validate:"oneof=id -id name -name"`
}
```

The service gives them to its table. The filter is a struct whose `json` tags name the columns, and a field with
`omitempty` filters nothing when it is empty:

```go
// filter holds the fields of ListParams that select users.
type filter struct {
	Name string `json:"name,omitempty"`
}

// List is a page of the users.
func (s *Service) List(ctx context.Context, page store.PageRequest, in ListParams) (store.Page[User], error) {
	return s.table.Paginate(ctx, page, filter{Name: in.Name}, store.SortBy(in.Sort))
}
```

`GET /v1/users?name=Ada&sort=-id` now keeps the users with this name, newest first. A filter keeps the rows whose
field equals the value, and a `-` before a field sorts in descending order. Any other `sort` answers `422`, so only what
the params declare reaches the database.

A list counts its rows, and the database reads those before the page. On a large table, index the fields that filter and
sort.

## Errors

### Refusing in a business rule

A missing record needs no code: `Find`, `Update`, `Change` and `Delete` of a [table](./tables) give the error of a `404`
by themselves. For a rule of the business, return an error of the package `domain`, from the model or the service. It
names no HTTP status, so the same rule serves an endpoint, a tool and a seed:

```go
return domain.Refused("The user is already deactivated.")
```

| Error | Answer |
| --- | --- |
| `domain.Refused("...")` | `409`: the state of the resource refuses the action |
| `domain.NotFound("...")` | `404` |
| `domain.Taken("email")` | `422`, with the field, as the table does for a unique value |

### Refusing in a handler

For a refusal of HTTP itself, a handler returns an error of the package `problem`, with its status:

```go
return Response{}, problem.New(http.StatusForbidden, "Admins only.")
```

Extra members of the problem, headers and the error that caused it are added with chained calls:

```go
return Response{}, problem.New(http.StatusServiceUnavailable, "The bank does not answer.").
	WithHeader("Retry-After", "30").
	WithExtension("provider", "bank").
	WithCause(err)
```

The cause stays on the server, in the log: the client only receives the status, the detail and the extra members.

### Naming a problem

A domain [in layers](./layers) returns errors of its own, which know nothing of Orbel. `app.Problems` says how each one
is answered, with a status from `400` to `499`. `ProblemOf` answers every error of a type, and `ProblemIs` one error,
even wrapped with `%w`:

```go
app.Problems(
	orbel.ProblemOf[*domain.ClosedError](409).WithType("", "The order is closed"),
	orbel.ProblemIs(domain.ErrStale, 412).WithType("", "The order has changed"),
)
```

The client reads the message of the error in `detail`. `WithType` gives the problem a `type`, a URI of yours, and a
`title`, for a client that tells several problems of one status apart.

### Problem details

Every error, from your code or from Orbel (`404`, `405`, `415`, `422`, `429`), is an RFC 9457 problem details
response, of type `application/problem+json`. Its `instance` holds the [id of the request](#request-ids):

```json
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "detail": "Nothing in users has the id 9.",
  "instance": "urn:orbel:request:YEYYPOSNZCMGQOEWROZO2KI27X"
}
```

Any other error becomes a `500`, and so does a panic. Its message is only shown when
[debug mode](./configuration#debug-mode) is on.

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

An API that needs another service, such as a queue, adds its check in `bootstrap/app.go`. The server then does not start
without that service, and `GET /ready` answers `503` while it is down:

```go
app.Checks(queue.Ping) // func(ctx context.Context) error
```
