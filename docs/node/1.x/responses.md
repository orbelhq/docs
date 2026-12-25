# Responses and errors

## Introduction

Every response of an Orbel API follows the same shape. A successful body is wrapped in a `data` envelope, and an
error is an RFC 9457 problem details response. Your controllers give typed values, and Orbel turns them into the
right status code and body.

## Responses

A response is the JSON your API promises. It declares the public fields, so the model can change without
breaking the clients, and a stored field that it does not declare is never sent.

### Writing responses

A response is a Zod schema, in a file of its domain, such as `user.response.ts`:

```ts
import { z } from 'zod';

/** The JSON of an account, without the hash of its password. */
export const AccountResponse = z.object({
  id: z.int(),
  email: z.string(),
  role: z.enum(['member', 'admin']),
});
```

The route names it, and the controller gives the model. Orbel keeps the fields of the schema and drops the others, here
`password_hash`:

```ts
route.get('/me').summary('Show my account').returns(AccountResponse).handle(accounts.show),
```

```json
{"data": {"id": 1, "email": "ada@example.com", "role": "admin"}}
```

JSON fields are written in `snake_case`. A model that lacks a field of the response does not compile.

### Computed fields

A field that the model does not have is computed by a function beside the schema:

```ts
/** The JSON of an order. */
export const OrderResponse = z.object({
  id: z.int(),
  user_id: z.int(),
  product_id: z.int(),
  quantity: z.int(),
  total: z.number(),
  is_large: z.boolean(),
});

export type OrderResponse = z.infer<typeof OrderResponse>;

/** What the API shows of an order. */
export function shown(order: Order): OrderResponse {
  return { ...order, is_large: order.total >= 1000 };
}
```

The controller calls it: `created(shown(await this.#service.create(body)))`.

### The version of a resource

A `GET` carries an [`ETag`](./http#concurrent-changes-with-if-match), made from its body. A model that counts its own
versions may name them instead. Wrap its response with `versioned`:

```ts
const shown = z.object({ id: z.uuid(), customer: z.string(), total: z.int() });

/** The JSON of an order, whose `ETag` is the version of the order. */
export const OrderResponse = versioned(shown, (order) => order.version);
```

The `200` of an action that returns this response, such as `POST /v1/orders/7/pay`, then carries the `ETag` of the new
version.

### Status codes

A response answers `200`. For a creation, declare `creates` and give `created`, which answers `201` with a `Location`
header such as `/v1/users/3`, made from the path of the request and the `id` of the value:

```ts
return created(user);
return created(post, post.slug); // another name than its id
return created(payment, { location: `/v1/payments/${String(payment.id)}` }); // elsewhere than under the request
```

A route without `returns`, `creates` or `accepts`, such as a delete, answers `204 No Content`. For work that ends later,
declare `accepts` and give `accepted`, which answers `202` and says where to follow it, and when to ask again, in
seconds:

```ts
return accepted(job, { location: '/v1/exports/9', retryAfter: 5 });
```

For any other status, or for a header or a cookie of your own, give a `Reply`:

```ts
return new Reply(report, { status: 200, headers: { 'X-Total': '3' } });
```

## Pagination

A list declares `pageOf`, and its context holds the `page` that the client asks for with `?page=2&per_page=20`: 20 rows
by default, 100 at most. A larger `per_page`, or a `page` below 1, answers `400`. The service gives a page of models:

```ts
/** A page of the users, filtered and sorted: `?page=2&name=Ada&sort=-id`. */
readonly list = ({ page, query }: Context<{ page: PageRequest; query: ListUsersParams }>): Promise<Page<User>> =>
  this.#service.list(page, query);
```

When the response has computed fields, `map` turns each model into its response:

```ts
return (await this.#service.list(page, query)).map(shown);
```

The body carries the rows in `data` and the pagination in `meta`:

```json
{
  "data": [{"id": 21, "email": "grace@example.com", "name": "Grace", "active": true}],
  "meta": {"page": 2, "per_page": 20, "total": 21, "last_page": 2}
}
```

A page counts the rows of its list, and the database reads those that come before it. On a large table, filter and sort
by columns that have an [index](./database#making-an-index-on-a-large-table), and put a
[rate limit](./rate-limiting) on the route.

### Filtering and sorting

The filters of a list are the fields of its params, and `sort` lists the orders that it accepts:

```ts
/** How a list of users is filtered and sorted: `?name=Ada&sort=-id`. */
export const ListUsersParams = z.object({
  name: z.string().optional(),
  sort: z.enum(['id', '-id', 'name', '-name']).default('id'),
});
```

The service gives them to its table. A filter that is `undefined` filters nothing:

```ts
list(page: PageRequest, { name, sort }: ListUsersParams): Promise<Page<User>> {
  return this.#table.paginate(page, { where: { name }, sort });
}
```

`GET /v1/users?name=Ada&sort=-id` now keeps the users with this name, newest first. A filter keeps the rows whose
field equals the value, and a `-` before a field sorts in descending order. Any other `sort` answers `422`, so only what
the params declare reaches the database.

## Errors

### Refusing in a business rule

A missing record needs no code: `find`, `update`, `change` and `delete` of a [table](./tables) throw the error of a
`404` by themselves. For a rule of the business, throw an error of `@orbel/framework/domain`, from the model or the
service. It names no HTTP status, so the same rule serves an endpoint, a tool and a seed:

```ts
throw new RefusedError('The user is already deactivated.');
```

| Error | Answer |
| --- | --- |
| `RefusedError` | `409`: the state of the resource refuses the action |
| `NotFoundError` | `404` |
| `TakenError`, of `@orbel/framework/data` | `422`, with the field, as the table does for a unique value |

### Refusing in a controller

For a refusal of HTTP itself, a controller throws a `Problem`, with its status:

```ts
throw new Problem(403, 'Admins only.');
```

Extra members of the problem, headers and the error that caused it go in its options:

```ts
throw new Problem(503, 'The bank does not answer.', {
  headers: { 'Retry-After': '30' },
  extensions: { provider: 'bank' },
  cause: error,
});
```

The cause stays on the server, in the log: the client only receives the status, the detail and the extra members.

### Naming a problem

A domain [in layers](./layers) throws errors of its own, which know nothing of Orbel. `app.problems` says how each class
is answered, with a status alone, or with a title and a type:

```ts
app.problems(
  [OrderNotFound, 404],
  [OrderClosed, { status: 409, title: 'The order is closed' }],
  [OrderChanged, 412],
);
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

An API that needs another service, such as a queue, adds its check in `bootstrap/app.ts`. The server then does not start
without that service, and `GET /ready` answers `503` while it is down:

```ts
app.checks(async () => {
  await queue.ping();
});
```
