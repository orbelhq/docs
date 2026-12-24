# Validation

## Introduction

Orbel validates the input of an endpoint before your code runs. You write the input as a [Zod](https://zod.dev) schema:
its fields are what the client sends, with their types and their rules. A request that breaks them never reaches the
controller: the client receives a `422` response that lists every wrong field. The same schema gives the TypeScript type
of the input, describes the request in the [OpenAPI](./openapi) document and is the input of an [MCP tool](./mcp), so
the contract is written once.

## Validation quickstart

### Writing the params

The inputs of a domain are in one file, such as `user.params.ts`, a schema per route and its type of the same name:

```ts
import { z } from 'zod';

/** What a request that creates a user must give. */
export const CreateUserParams = z.object({
  email: z.email().max(254).toLowerCase(),
  name: z.string().min(1).max(80),
});

export type CreateUserParams = z.infer<typeof CreateUserParams>;
```

The route says where the values come from:

| Call of the route | Where the values come from |
| --- | --- |
| `/users/{id:int}` | The path: no schema to write |
| `.query(ListUsersParams)` | The query string, `?sort=-id` |
| `.body(CreateUserParams)` | The body: a JSON object, or a form when the schema has a [file](./uploads) |

A field is required, unless it says `.optional()` or has a `.default(...)`.

### Reading the validated input

The controller names the type in its context, and gives the value to the service:

```ts
/** Creates a user, and answers 201 with its location. */
readonly create = async ({ body }: Context<{ body: CreateUserParams }>): Promise<Created<User>> =>
  created(await this.#service.create(body));
```

`body` holds **only** the declared fields, so an unexpected field never reaches your code. A [table](./tables)
stores it as it is, `this.#table.create(params)`, or the service adds values of its own:

```ts
return this.#table.create({ ...params, active: true });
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

A `PATCH` changes only the fields that it sends. Its schema is that of the creation, made partial:

```ts
/** What a change of a user may give: only the fields sent change. */
export const UpdateUserParams = CreateUserParams.partial();
```

A field that is sent keeps its rules, and `update` of the table changes it alone.

> [!WARNING]
> Give no `.default(...)` to a field of a creation whose schema you make partial: a change that leaves the field out
> would then write its default value. Set it in the service, as `active` above.

### Fields that a client may clear

A `null` is refused, unless the field is `nullable`:

```ts
phone: z.string().max(20).nullable().optional(),
```

`{"phone": "+225 01"}` sets the phone, `{"phone": null}` clears it, and `{}` keeps it. In the model, the field is
`z.string().nullable()`, and its column accepts `NULL`.

## Available types

| Schema | What a client sends |
| --- | --- |
| `z.string()`, `z.int()`, `z.number()`, `z.boolean()` | This type of JSON: `"5"` is not an integer |
| `z.iso.date()` | A calendar date such as `2026-12-31` |
| `z.iso.datetime({ offset: true })` | A date and time of RFC 3339 with its offset, such as `2026-12-31T20:00:00Z` |
| `z.enum(['draft', 'published'])` | One of these texts |
| `z.array(z.string())` | A list |
| `z.object({...})`, `z.array(z.object({...}))` | An object, a list of objects |
| `z.file()` | A [file](./uploads): the body is then a form, `multipart/form-data` |

A query string is text, so its values are read as the type of the field: `?user_id=3` reaches your code as the number
`3`. An empty value, `?name=`, counts as left out.

## Available rules

These rules of Zod cover most fields. Orbel writes the sentence of each one for the client:

| Rule | Passes when the value |
| --- | --- |
| `.min(1)`, `.max(80)` | Has at least or at most this size: the characters of a text, the value of a number, the count of a list, the bytes of a file |
| `z.email()` | Is a valid email address |
| `z.url()` | Is a URL |
| `z.uuid()` | Is a UUID |
| `.regex(/^[A-Z]{3}$/)` | Matches this pattern |
| `.toLowerCase()`, `.trim()` | Is any text: your code receives it changed |
| `.mime(['image/png'])` | Is a file of one of these types, read from its content |

> [!TIP]
> Give every text and every list a `max`. A client then never sends more than what your database and your code
> expect.

### Lists and nested objects

An order holds several lines, each with fields of its own. Write the line as a schema too, and make a list of it:

```ts
/** What it orders of one product. The price of a unit is in cents. */
const LineParams = z.object({
  product: z.string().min(1).max(80),
  quantity: z.int().min(1).max(1000),
  unit_price: z.int().min(0).max(100_000_000),
});

/** What a request that places an order gives. */
export const PlaceOrderParams = z.object({
  customer: z.string().min(1).max(80),
  lines: z.array(LineParams).min(1).max(50),
});
```

An error names the path of its field: `{"errors": {"lines.0.quantity": ["The lines.0.quantity field must be at least
1."]}}`.

### Unique values

A value that only one row may have, such as an email, is a rule of what is stored. Name the field when the service opens
its [table](./tables#unique-fields), and the second user with the same email receives a `422`:

```json
{"errors": {"email": ["The email field is already taken."]}}
```

The value is compared as it is stored, which is why the example above adds `toLowerCase`: `Ada@example.com` and
`ada@example.com` are then one address.

### Values of another resource

That a product exists is a rule of the business, so the service reads it: `await this.#products.find(product_id)` throws
the error of a `404` when it does not.

## Rules of your own

A rule on the text itself, such as the format of a code, belongs to the schema. Add it with `refine`, and the client
reads its message:

```ts
code: z.string().refine((code) => !code.startsWith('0'), 'The code must not start with 0.'),
```

A rule of the business does not. Write it in the model or in the service, which refuses with an error of
[`@orbel/framework/domain`](./responses#refusing-in-a-business-rule). The same rule then holds for a request, a seed and
a test.
