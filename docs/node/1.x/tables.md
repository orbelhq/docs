# Models and tables

## Introduction

A model is a Zod schema that lists the fields of a record, with the rules that the record keeps by itself. A table reads
and writes those models in the SQL table of the same name. The table stays inside the service of its domain: the
controllers and the other domains call the service, and never see the storage.

## Defining models

A model has an `id` and a field per column, in `snake_case`:

```ts
import { z } from 'zod';

/** A user as it is stored. The API shows it as a `UserResponse`, its public contract. */
export const User = z.object({
  id: z.int(),
  email: z.string(),
  name: z.string(),
  active: z.boolean(),
});

export type User = z.infer<typeof User>;
```

A field is a text, a number or a boolean, `nullable` when its column accepts `NULL`, or an object or a list, stored as
JSON in a text column. A date is a text of [ISO 8601](./validation#available-types).

## Opening a table

The service of a domain receives the storage, and opens the table of its model:

```ts
import type { Storage, Table } from '@orbel/framework/data';

/** Reads and changes the users. Every other domain goes through it. */
export class UserService {
  readonly #table: Table<User>;

  constructor(storage: Storage) {
    this.#table = storage.table('users', User, { unique: ['email'] });
  }

  find(id: number): Promise<User> {
    return this.#table.find(id);
  }
}
```

The first value names the SQL table, which a [migration](./database#migrations) creates.

## Reading and writing

Each method gives a promise:

| Method | What it does |
| --- | --- |
| `find(id)` | Gives the model, or throws the error of a `404` |
| `first({ where, sort })` | Gives the first model with these values, or `undefined` |
| `findMany(ids)` | Gives the models of these ids, in a `Map` by id, in one read |
| `paginate(page, { where, sort })` | Gives a [page](./responses#pagination) of models, filtered and sorted |
| `create(values)` | Stores a new row, and gives the model with its `id` |
| `update(id, changes, check)` | Changes the fields given and keeps the others |
| `change(id, rule)` | Applies a [business rule](#business-rules) |
| `delete(id, check)` | Removes the row |

The values are the params of the request, or a model. An unknown id answers `404` with `Nothing in users has the id 7.`,
so your code has no check to write. The `check` of a write serves [`If-Match`](./http#concurrent-changes-with-if-match).

## Business rules

A rule on what is stored is a function beside the model. It gives the fields that change, or throws a `RefusedError` of
`@orbel/framework/domain`, which the client receives as a `409`:

```ts
/** What changes in a user that is deactivated. A user is deactivated once: the API answers 409 to the second time. */
export function deactivated(user: User): Pick<User, 'active'> {
  if (!user.active) {
    throw new RefusedError('The user is already deactivated.');
  }

  return { active: false };
}
```

The service applies it with `change`, which reads the row, runs the rule and writes the result in one step:

```ts
/** Deactivates the user in one step: of two requests at once, the second is refused. */
deactivate(id: number): Promise<User> {
  return this.#table.change(id, deactivated);
}
```

The row is held between the read and the write. So when two requests arrive at once, the second one sees what the first
one stored, and is refused. Use `change` whenever a write depends on what is stored, such as a stock that must not go
below zero:

```ts
// src/products/product.ts

/** What changes in a product when a quantity leaves its stock, which never goes below zero. */
export function reserved(product: Product, quantity: number): Pick<Product, 'stock'> {
  if (product.stock < quantity) {
    throw new RefusedError('The stock is too low.');
  }

  return { stock: product.stock - quantity };
}
```

A rule with an argument is called in a function:

```ts
// src/products/product.service.ts

/** Takes a quantity of the product out of its stock, in one step. */
reserve(id: number, quantity: number): Promise<Product> {
  return this.#table.change(id, (product) => reserved(product, quantity));
}
```

A rule that reads nothing but the model is [tested](./testing#testing-a-business-rule) without HTTP nor a database.

## Ids that the domain gives

By default, the database gives an integer to each new row. A model whose id is a text gives its own, such as a UUID that
exists before the row is stored. Say so in its schema:

```ts
/** A row of the table `orders`. */
const StoredOrder = z.object({ id: z.uuid(), customer: z.string(), total: z.int() });
```

Its column is `id CHAR(36) PRIMARY KEY` in the migration, and `create` receives the id with the other values:

```ts
await this.#table.create({ id: crypto.randomUUID(), customer, total });
```

Every method of the table takes it, and the route says `{id:uuid}`.

## Unique fields

Name a field that only one row may have in the `unique` option of the table, as `email` above, and give its column a
`UNIQUE` constraint in the migration:

```sql
email VARCHAR(254) NOT NULL UNIQUE
```

A value already taken then answers `422` with the name of the field. The constraint decides between two requests that
send the same value at the same moment: one passes, the other receives the same `422`, or a `409` inside a
[transaction](./database#transactions).

## Related models

There is no relation to declare. An order belongs to a user through its `user_id`. The service of the orders lists those
of a user from its own table, with a [filter](./responses#filtering-and-sorting):

```ts
return this.#table.paginate(page, { where: { user_id }, sort });
```

For the other side, it asks the service of the users, `users.find(order.user_id)`.

### Avoiding one read per row

To show the users of a whole page of orders, read them all at once with `findMany`, instead of one read per order. The
table belongs to the users, so their service has a method that calls it:

```ts
// src/users/user.service.ts

/** The users of these ids, by id. */
findMany(ids: readonly number[]): Promise<ReadonlyMap<number, User>> {
  return this.#table.findMany(ids);
}
```

The orders then find each user by its id:

```ts
const buyers = await users.findMany(orders.map((order) => order.user_id));

// the user of an order is buyers.get(order.user_id)
```
