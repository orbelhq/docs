# Database

## Introduction

An Orbel project stores its data in a SQL database. It starts on SQLite, a file of the project with nothing to install,
and moves to PostgreSQL or MySQL with one setting and one driver. Your domains read and write [typed tables](./tables),
and any other query is one that you write with [Kysely](https://kysely.dev), a typed SQL builder: there are no hidden
queries and no lazy loading.

## Configuration

`DATABASE_URL`, in `.env`, is the address of the database:

```ini
DATABASE_URL=sqlite:storage/database.sqlite
```

| Database | Address |
| --- | --- |
| SQLite | `sqlite:storage/database.sqlite`, a path from the folder of the project |
| PostgreSQL | `postgres://user:password@localhost:5432/name` |
| MySQL | `mysql://user:password@localhost:3306/name` |

Percent-encode a special character of the user, the password or the name, as in any URL: `p@ss` is written `p%40ss`.

### Using PostgreSQL or MySQL

SQLite comes with Node.js. For another database, the project gives its driver to the application. The code of the
domains stays the same:

1. Install the driver, `npm install pg` for PostgreSQL or `npm install mysql2` for MySQL.
2. Give it to the application in `bootstrap/app.ts`.
3. Set `DATABASE_URL`, and write the [migrations](#writing-migrations) in the SQL of the database.
4. Create the [database of the tests](./testing#the-database-of-the-tests).

::: code-group

```ts [PostgreSQL]
import { postgres } from '@orbel/framework/postgres';

export function createApp(config: Config): App {
  return new App(config, [postgres]).use(throttle({ requests: 60, seconds: 60 }));
}
```

```ts [MySQL]
import { mysql } from '@orbel/framework/mysql';

export function createApp(config: Config): App {
  return new App(config, [mysql]).use(throttle({ requests: 60, seconds: 60 }));
}
```

:::

> [!NOTE]
> A MySQL server without TLS on your own computer also needs `?allowPublicKeyRetrieval=true` at the end of
> `DATABASE_URL`.

### Connections

The API keeps up to `DATABASE_MAX_CONNECTIONS` connections open, 25 by default, and a request waits for a free one. This
number times the servers of your API must stay under the `max_connections` of the database. After
`DATABASE_ACQUIRE_TIMEOUT` seconds without one, 5 by default, the request answers `503`.

### Slow queries

A query that runs for too long holds a connection that other requests wait for. `DATABASE_TIMEOUT` gives it a limit, 30
seconds by default, and the request then answers `503`:

```ini
DATABASE_TIMEOUT=10
```

A transaction that waits as long between two queries is cut too. A migration has no such limit.

- MySQL limits a `SELECT` alone. A write that lasts answers `503` 2 seconds after the limit, and may still be stored:
  read what is stored before you send it again.
- SQLite has no such limit.

> [!WARNING]
> A PgBouncer refuses a setting that it does not know. Name `statement_timeout` and
> `idle_in_transaction_session_timeout` in its `ignore_startup_parameters`, and give the limit to the role in
> PostgreSQL: `ALTER ROLE app SET statement_timeout = '30s'`. When you cannot, end `DATABASE_URL` with
> `?statement_timeout=&idle_in_transaction_session_timeout=`, which sends neither.

### Reading a replica

A replica is a copy of the database, that its server keeps up to date. When the reads are too many for one server, send
some of them there. `DATABASE_READ_URL`, optional, is its address, on a server of the same kind, PostgreSQL or MySQL:

```dotenv
DATABASE_READ_URL=postgres://user:password@replica.example.com:5432/name
```

Nothing goes to the replica by itself: your code chooses, table by table:

```ts
const products = app.storage.table('products', Product);
const reports = app.storage.replica.table('reports', Report);
```

`app.storage.replica.queries` does the same for a [query](#running-sql-queries).

A replica is late by a moment. Read there what may be a little old, such as a report or an export, and never what the
client has just written.

- Without `DATABASE_READ_URL`, `replica` reads the database itself: the same code runs on your computer.
- Inside a transaction, it reads in the transaction, and sees its changes.
- It refuses to write, with or without the setting. A write inside a statement of `sql` is refused by the server of the
  replica only: not without the setting, nor inside a transaction.
- While the replica is down, the routes that read it answer `503`. The others go on, and `/ready` stays `200`.
- It has as many [connections](#connections) of its own as the database.

> [!WARNING]
> The connections to a replica are set to only read. Behind a PgBouncer that shares a connection between transactions,
> give the replica a database of its own in PgBouncer: the main one would get connections that refuse to write.

## Migrations

A migration is a plain SQL file of `database/migrations`. The files are applied in the order of their names:

```sql
-- database/migrations/0001_create_products.sql
CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(255) NOT NULL,
    price DOUBLE PRECISION NOT NULL
);
```

### Writing migrations

`make resource` writes the migration of its table, for the database of `DATABASE_URL`. For any other change, the
`make migration` command creates the next numbered file, and you write its SQL:

```bash
orbel make migration add_stock_to_products   # database/migrations/0002_add_stock_to_products.sql
```

By default, a table has an integer `id` that the database gives itself:

| Database | The column `id` |
| --- | --- |
| SQLite | `id INTEGER PRIMARY KEY AUTOINCREMENT` |
| PostgreSQL | `id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY` |
| MySQL | `id BIGINT AUTO_INCREMENT PRIMARY KEY` |

A model may also choose [its own id](./tables#ids-that-the-domain-gives), such as a UUID.

### Running migrations

To apply the new migrations, run the `migrate` command. `migrate status` lists each file, applied with its date
or pending:

```bash
orbel migrate
orbel migrate status
```

Each file runs in a transaction and is recorded in the `migrations` table, so it only runs once, even when two servers
migrate at the same moment. A file that fails is rolled back and stays pending: fix it, then run `orbel migrate` again.
Never change a file that was applied: write another one.

> [!WARNING]
> MySQL commits by itself on `CREATE`, `ALTER` and `DROP`, so a failing file may leave its first statements
> applied there. Keep one change per file.

When another process is already applying the migrations, `orbel migrate` waits for it for a minute at most, then fails:
run it again.

### Making an index on a large table

On PostgreSQL, `CREATE INDEX` stops the writes to its table until it ends. `CREATE INDEX CONCURRENTLY` does not, but
PostgreSQL refuses it in a transaction. Give it a file of its own, with one statement, whose first line says so:

```sql
-- orbel:no-transaction
CREATE INDEX CONCURRENTLY products_name ON products (name);
```

An index made, dropped or built again `CONCURRENTLY` waits for the transactions that started before it, for as long as
they last. Any other statement gives up after 5 seconds behind a transaction that holds its table, as in the other
files. When the file fails, it may leave its work half done, such as an invalid index: undo it, then run `orbel migrate`
again. SQLite ignores the first line.

## Running SQL queries

A [table](./tables) reads and writes the rows of one model. For anything else, such as a sum or a join, the service
keeps the storage of its constructor, whose `queries` is a Kysely query builder. Name the tables that the query reads,
with their models, and TypeScript checks every column:

```ts
/** What a user spent. */
export interface Total {
  readonly user_id: number;
  readonly total: number;
}

/** The users who spent this amount at least. */
totalsPerUser(least: number): Promise<readonly Total[]> {
  return this.#storage.queries
    .$extendTables<{ orders: Order }>()
    .selectFrom('orders')
    .select(({ fn }) => ['user_id', fn.sum<number>('total').as('total')])
    .groupBy('user_id')
    .having(({ fn }) => fn.sum('total'), '>=', least)
    .execute();
}
```

The values always go through placeholders, never into the text of the query. For a statement that the builder cannot
write, the `sql` tag of Kysely does the same with the values between `${}`:

```ts
import { sql } from 'kysely';

const { rows } = await sql<Total>`
  SELECT user_id, SUM(total) AS total FROM orders GROUP BY user_id HAVING SUM(total) >= ${least}
`.execute(this.#storage.queries);
```

A query inside a [transaction](#transactions) is part of it.

> [!NOTE]
> A query gives what the driver reads: PostgreSQL gives a sum as a text, and SQLite a boolean as `0` or `1`. The tables
> of the models convert these values for you.

### Using an ORM

An ORM that opens its own connections writes outside of your transactions. On PostgreSQL and MySQL,
`app.database.connection` lends it the connection of the open transaction, that of the driver. This service receives
`app.database`, a `Database` of `@orbel/framework/database`, and uses Objection:

```ts
import knex from 'knex';
import { DBError, Model } from 'objection';
import type { PoolClient } from 'pg';

const orm = knex({ client: 'pg' }); // no address: it only builds the queries

class Order extends Model {
  static override readonly tableName = 'orders';
  declare readonly id: number;
  declare readonly total: number;
}


async function insertOrder(client: PoolClient, order: NewOrder): Promise<void> {
  try {
    await Order.query(orm)
      .onBuildKnex((query) => void query.connection(client))
      .insert(order);
  } catch (error) {
    throw error instanceof DBError ? new Error('The order was not added.', { cause: error.nativeError }) : error;
  }
}

await this.#database.transaction(() => this.#database.connection((client: PoolClient) => insertOrder(client, order)));
```

On MySQL, the connection is a `PoolConnection` of `mysql2`, and the client of Knex is `mysql2`. Keep these rules in mind:

- `connection` works inside a transaction only, and Orbel starts and ends this transaction, never the ORM.
- Await every query inside the function: the connection is refused after it.
- Give the error of the driver as the `cause` of yours. A duplicate then answers `409`, and a database that is down
  `503`.
- An ORM belongs to the service of a flat domain or to a file that it calls, and to `infrastructure/` in layers. `orbel
  check` refuses it elsewhere, but in the tests.
- `orbel check` compiles the types of your packages too. Those of Objection 4.4 pass. Those of Drizzle 0.45.4, MikroORM
  7.2 and Sequelize 6.37 do not.

## Transactions

Each write of a table is a transaction by itself. To group the writes of several tables, open one in the service:

```ts
/** Places an order: a stock too low refuses it, and leaves everything as it was. */
create({ user_id, product_id, quantity }: CreateOrderParams): Promise<Order> {
  return this.#storage.transaction(async () => {
    const { price } = await this.#products.reserve(product_id, quantity);

    return this.#table.create({ user_id, product_id, quantity, total: price * quantity });
  });
}
```

When the function throws, everything it wrote is rolled back: an order refused leaves the stock as it was. The tables
and the queries called inside the function join its transaction by themselves, those of another service included. A
transaction opened inside another one joins it.

## Seeding

Seeds fill the tables with fake rows, for development and demos. Each file of `database/seeds`, such as `0001_users.ts`,
exports by default a function that creates the rows of a domain through its service:

```ts
import type { Seeder } from '@orbel/framework/data';

import { UserService } from '../../src/users/user.service.ts';

/** Adds 20 fake users. */
export default async function seedUsers(seeder: Seeder): Promise<void> {
  const users = new UserService(seeder.storage);

  await seeder.add('users', 20, (fake, number) =>
    users.create({ email: `user${String(number)}@example.com`, name: fake.name() }),
  );
}
```

A seed goes through the service, so its rows keep the rules of the business.

The next command writes a seed that you complete, here `0002_products.ts`:

```bash
orbel make seed products
```

The `db seed` command runs every file of the folder in the order of the numbers, so a seed comes after those whose rows
it needs:

```bash
orbel db seed
```

`fake` gives `name()`, `email()`, `word()`, `sentence(6)`, `number(1, 100)`, `boolean()`, `date()` and
`pick(['draft', 'published'])`. It gives the same values on every run, so a demo always looks the same. `number` is the
number of the row, from 1.

> [!NOTE]
> `orbel db seed` adds its rows on each run. When one is refused, such as an email already taken, none is stored: run it
> after `orbel db reset`.

> [!NOTE]
> A project that names its seeds with `.seeds(seedUsers)`, as before 1.2, still runs only those. To run every file, export
> each seed by default and remove the call.

### Starting again

`orbel db reset` erases every table, then applies the migrations again. The seeds then fill an empty database:

```bash
orbel db reset
orbel db seed
```

It runs only when `APP_ENV` is `local`, `development` or `testing`. Without `APP_ENV`, the environment is `production`: it
refuses, and nothing is erased.
