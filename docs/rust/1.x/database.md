# Database

## Introduction

An Orbel project stores its data in a SQL database. It starts on SQLite, a file of the project with nothing to install,
and moves to PostgreSQL or MySQL with one setting and one feature. Your domains read and write [typed tables](./tables),
and any other query is the SQL that you write with [sqlx](https://docs.rs/sqlx): there are no hidden queries and no lazy
loading.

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

SQLite is part of the program. For another database, a build holds the feature that you name. The code of the domains
stays the same:

1. In `Cargo.toml`, add the feature `postgres` or `mysql` to `orbel` and to `orbel-console`.
2. Set `DATABASE_URL`, and write the [migrations](#writing-migrations) in the SQL of the database.
3. Create the [database of the tests](./testing#the-database-of-the-tests).

::: code-group

```toml [PostgreSQL]
orbel = { version = "=1.7.0", features = ["docs", "postgres"] }
orbel-console = { version = "=1.7.0", features = ["mcp", "postgres"] }
```

```toml [MySQL]
orbel = { version = "=1.7.0", features = ["docs", "mysql"] }
orbel-console = { version = "=1.7.0", features = ["mcp", "mysql"] }
```

:::

### Connections

The API keeps up to `DATABASE_MAX_CONNECTIONS` connections open, 25 by default, and a request waits for a free one. This
number times the servers of your API must stay under the `max_connections` of the database.

### Slow statements

A statement that runs for too long holds a connection that other requests wait for. `DATABASE_TIMEOUT` gives it a limit,
30 seconds by default, and the request then answers `503`:

```ini
DATABASE_TIMEOUT=10
```

| Database | What the limit stops |
| --- | --- |
| PostgreSQL | Any statement |
| MySQL | A `SELECT`, and the wait for a row that another transaction holds |
| MariaDB | Any statement |
| SQLite | Nothing |

`0` sets no limit, and a migration never has one. A limit in `DATABASE_URL`, such as `?statement_timeout=5000` for
PostgreSQL, wins over `DATABASE_TIMEOUT`.

The database applies this limit itself. When it no longer answers at all, such as a server that froze, the API gives up
5 seconds later, and the request answers `503`. On MySQL, this stops a write of a table that runs for that long too.

A query of your own, on `pool` or `connection()`, has the limit of the database, but not these 5 seconds: it ends with
[`WRITE_TIMEOUT`](./configuration#timeouts) when the database no longer answers.

> [!WARNING]
> A PgBouncer refuses a setting that it does not know. Behind one, set `DATABASE_TIMEOUT=0` and give the limit to the
> role in PostgreSQL: `ALTER ROLE name SET statement_timeout = '30s'`.

### Reading a replica

A replica is a copy of the database, that its server keeps up to date. When the reads are too many for one server, send
some of them there. `DATABASE_READ_URL`, optional, is its address, on a server of the same kind, PostgreSQL or MySQL:

```dotenv
DATABASE_READ_URL=postgres://user:password@replica.example.com:5432/name
```

Nothing goes to the replica by itself: your code chooses, table by table:

```rust
let products = Table::<Product>::new(app.storage());
let reports = Table::<Report>::new(&app.storage().replica());
```

`app.storage().replica().pool()` does the same for a [query](#running-sql-queries).

A replica is late by a moment. Read there what may be a little old, such as a report or an export, and never what the
client has just written.

- Without `DATABASE_READ_URL`, `replica()` reads the database itself: the same code runs on your computer.
- Inside a transaction, it reads in the transaction, and sees its changes.
- It refuses to write, with or without the setting. SQL that writes, sent to its `pool()`, is refused by the server of the
  replica only: not without the setting.
- While the replica is down, the routes that read it answer `503`. The others go on, and `/ready` stays `200`.
- It has as many [connections](#connections) of its own as the database, and the same limit on its [slow
  statements](#slow-statements).

> [!WARNING]
> The connections to a replica ask PostgreSQL to only read, as they open. A PgBouncer in front of the replica needs
> `ignore_startup_parameters = options`.

### Changing the main server

When another server of PostgreSQL or MySQL takes the role of the main one, behind the same address, the API follows it
without a restart:

- While the server that it reaches refuses the writes, they answer `503` with `Retry-After`. The reads go on.
- `GET /ready` stays `200` and adds `"database": "read_only"` to its body. The [log](./logging) has a line when this
  begins and when it ends.
- Once the address leads to a server that takes the writes, they pass again. The API closes the connections to the old
  server after their use.

A request whose connection breaks before the answer gives `503` without `Retry-After`: its change may be made. Read what
is stored before you send it again.

### Writes on SQLite

SQLite makes one write at a time. The writes wait for their turn in the order in which they came, without holding a
connection, so the reads go on meanwhile.

## Migrations

A migration is a plain SQL file of `src/database/migrations`. The files are applied in the order of their names:

```sql
-- src/database/migrations/0001_create_products.sql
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
orbel make migration add_stock_to_products   # src/database/migrations/0002_add_stock_to_products.sql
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

Each file runs in a transaction and is recorded in the table `_sqlx_migrations`, so it only runs once. A file that fails
is rolled back and stays pending: fix it, then run `orbel migrate` again. Never change a file that was applied:
`migrate` then refuses to go on. Write another one.

The migrations are compiled in the program, so a server needs no `.sql` file. The API itself never applies them when it
starts: a deployment chooses when its tables change.

> [!WARNING]
> MySQL commits by itself on `CREATE`, `ALTER` and `DROP`, so a failing file may leave its first statements
> applied there. Keep one change per file.

### Making an index on a large table

On PostgreSQL, `CREATE INDEX` stops the writes to its table until it ends. `CREATE INDEX CONCURRENTLY` does not, but
PostgreSQL refuses it in a transaction. Give it a file of its own, with one statement, whose first line says so:

```sql
-- no-transaction
CREATE INDEX CONCURRENTLY products_name ON products (name);
```

An index made, dropped or built again `CONCURRENTLY` waits as long as it needs. Any other statement gives up after 5
seconds behind a transaction that holds its table, as in the other files. When the file fails, it may leave its work
half done, such as an invalid index: undo it, then run `orbel migrate` again.

> [!WARNING]
> Run the migrations on PostgreSQL itself, not through a PgBouncer that shares a connection between transactions: the
> lock that keeps two runs apart belongs to a connection.

### Migrating while the API runs

A migration that changes a table waits for the transactions that use it, and every new query on that table waits behind
the migration. On PostgreSQL, it therefore gives up after 5 seconds: the API goes on, and the file stays pending. Run
`orbel migrate` again once the long transaction is over. A file that must wait longer says so in its first line:

```sql
SET LOCAL lock_timeout = '30s';
ALTER TABLE products ADD COLUMN stock INTEGER;
```

On MySQL, the migration waits without this limit: run it when no long transaction uses the table.

The API that runs meanwhile reads [the columns that its models name](./tables#naming-the-columns), so a new column does
not disturb it. To remove a column, first deploy a version whose models no longer name it, then apply the migration.

## Running SQL queries

A [table](./tables) reads and writes the rows of one model. For anything else, such as a sum or a join, the service
keeps the storage of its constructor, whose `pool` is the one of sqlx. Give the rows a type that derives
`sqlx::FromRow`:

```rust
/// What a user spent.
#[derive(Debug, Clone, sqlx::FromRow, Serialize, Deserialize, JsonSchema)]
pub(crate) struct Total {
    pub(crate) user_id: i64,
    pub(crate) total: f64,
}
```

```rust
/// The users who spent this amount at least.
pub(crate) async fn totals_per_user(&self, least: f64) -> Result<Vec<Total>, StoreError> {
    let sql = "SELECT user_id, SUM(total) AS total FROM orders GROUP BY user_id HAVING SUM(total) >= $1";
    let Pool::Sqlite(pool) = self.storage.pool()?;

    Ok(sqlx::query_as(sql).bind(least).fetch_all(pool).await.map_err(StorageError::from)?)
}
```

The values always go through `bind`, never into the text of the query. SQLite and PostgreSQL write a placeholder `$1`,
MySQL `?`.

`Pool` has a variant for each database that the features enable. With one, `let Pool::Sqlite(pool)` is enough. With two,
write a `match` that also runs the query on `Pool::Postgres(pool)`.

## Transactions

Each write of a table is a transaction by itself. To group the writes of several tables, begin one in the service. Its
`storage` is what the tables and the services that change together receive:

```rust
/// Places an order: a stock too low refuses it, and leaves everything as it was.
pub(crate) async fn create(&self, params: CreateParams) -> Result<Order, StoreError> {
    let transaction = self.storage.begin().await?;
    let products = ProductService::new(transaction.storage());
    let product = products.reserve(params.product_id, params.quantity.into()).await?;
    let total = product.price * f64::from(params.quantity);
    let order =
        Order { id: 0, user_id: params.user_id, product_id: product.id, quantity: params.quantity.into(), total };
    let created = Table::new(transaction.storage()).create(order).await?;
    transaction.commit().await?;

    Ok(created)
}
```

Nothing is stored before `commit`. When a `?` leaves the function earlier, everything it wrote is rolled back: an order
refused leaves the stock as it was.

> [!WARNING]
> Until the `commit`, use only the storage of the transaction. A write through another one may wait for it, then answer
> `503`. For a query of your own, take `transaction.connection()` in place of the pool.

## Seeding

Seeds fill the tables with fake rows, for development and demos. Each file of `src/database/seeds` holds the function of
a domain, which creates its rows through the service:

```rust
// src/database/seeds/users.rs
use orbel::{Seeder, StoreError};

use crate::users::{CreateParams, UserService};

/// Adds 20 fake users.
pub(crate) async fn users(seeder: &mut Seeder) -> Result<(), StoreError> {
    let service = &UserService::new(seeder.storage());

    seeder
        .add("users", 20, |fake, number| {
            let params = CreateParams { email: format!("user{number}@example.com"), name: fake.name() };

            async move { service.create(params).await }
        })
        .await
}
```

`src/lib.rs` declares it:

```rust
mod database {
    pub(crate) mod seeds {
        mod users;

        pub(crate) use users::users;
    }
}
```

A seed goes through the service, so its rows keep the rules of the business.

The next command writes a seed that you complete, declares its module in `src/lib.rs`, and adds it to `src/bootstrap/app.rs`:

```bash
orbel make seed products
```

```rust
App::new(config)
    .migrations(sqlx::migrate!("src/database/migrations"))
    .seeds(seeds::users)
    .seeds(seeds::products)
```

The `db seed` command runs them in that order, so a seed comes after those whose rows it needs:

```bash
orbel db seed
```

`fake` gives `name()`, `email()`, `word()`, `sentence(6)`, `number(1, 100)`, `boolean()`, `date()` and
`pick(&["draft", "published"])`. It gives the same values on every run, so a demo always looks the same. `number` is the
number of the row, from 1.

> [!NOTE]
> `orbel db seed` adds its rows on each run. When one is refused, such as an email already taken, none is stored: run it
> after `orbel db reset`.

### Starting again

`orbel db reset` erases every table, then applies the migrations again. The seeds then fill an empty database:

```bash
orbel db reset
orbel db seed
```

It runs only when `APP_ENV` is `local`, `development` or `testing`. Without `APP_ENV`, the environment is `production`: it
refuses, and nothing is erased.
