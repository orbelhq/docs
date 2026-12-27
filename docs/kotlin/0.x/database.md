# Database

## Introduction

An Orbel project stores its data in a SQL database. It starts on SQLite, a file of the project with nothing to install,
and moves to PostgreSQL or MySQL with one setting and one driver. Your domains read and write [typed tables](./tables),
and any other query is SQL that you write yourself: there are no hidden queries and no lazy loading.

## Configuration

`DATABASE_URL`, in `.env`, is the address of the database:

```ini
DATABASE_URL=sqlite:storage/database.sqlite
```

| Database | Address |
| --- | --- |
| SQLite | `sqlite:storage/database.sqlite`, a path from the folder of the project |
| PostgreSQL | `postgres://user:password@localhost:5432/name` |
| MySQL, MariaDB | `mysql://user:password@localhost:3306/name` |

Percent-encode a special character of the user, the password or the name, as in any URL: `p@ss` is written `p%40ss`.

### Using PostgreSQL or MySQL

The code of the domains stays the same:

1. Add the JDBC driver of the database to `build.gradle.kts`.
2. Set `DATABASE_URL`, and write the [migrations](#writing-migrations) in the SQL of the database.

::: code-group

```kotlin [PostgreSQL]
dependencies {
    runtimeOnly("org.postgresql:postgresql:42.7.15")
}
```

```kotlin [MySQL, MariaDB]
dependencies {
    runtimeOnly("com.mysql:mysql-connector-j:26.10.0")
}
```

:::

### Connections

The API keeps up to `DATABASE_MAX_CONNECTIONS` connections open, 25 by default, and a request waits for a free one
without holding a thread. This number times the servers of your API must stay under the `max_connections` of the
database.

### Slow queries

A query that runs for too long holds a connection that other requests wait for. `DATABASE_TIMEOUT` gives it a limit, 30
seconds by default. PostgreSQL and MySQL then stop the query, and the request answers `503`:

```ini
DATABASE_TIMEOUT=10
```

When the server no longer answers at all, the API gives up 5 seconds later.

### Large reads

What the requests in flight read of the database, and their answers, share an eighth of the memory of Java. Beyond, a
request answers `503`. Keep the pages short,
and read a large export page by page.

### Writes on SQLite

SQLite makes one write at a time. The writes wait for their turn in the order in which they came, and the reads go on
meanwhile.

### Reading a replica

A replica is a copy of the database, that its server keeps up to date. When the reads are too many for one server, send
some of them there. `DATABASE_READ_URL`, optional, is its address, on a server of the same kind, PostgreSQL, MySQL or
MariaDB:

```dotenv
DATABASE_READ_URL=postgres://user:password@replica.example.com:5432/name
```

Nothing goes to the replica by itself: your code chooses, table by table:

```kotlin
private val products = app.table<Product, ProductId>("products")
private val reports = app.replica.table<Report, ReportId>("reports")
```

`app.replica.database.query(...)` does the same for a [query](#running-sql-queries).

A replica is late by a moment. Read there what may be a little old, such as a report or an export, and never what the
client has just written.

- Without `DATABASE_READ_URL`, `app.replica` reads the database itself: the same code runs on your computer.
- Inside a transaction, it reads in the transaction, and sees its changes.
- It refuses to write, with or without the setting. SQL that writes inside a `query`, such as `INSERT ... RETURNING`, is
  refused by the server of the replica only: not without the setting, nor inside a transaction.
- While the replica is down, the routes that read it answer `503`. The others go on, and `/ready` stays `200`.
- It has as many [connections](#connections) of its own as the database.

> [!WARNING]
> The connections to a replica are set to only read. Behind a PgBouncer that shares a connection between transactions,
> give the replica a database of its own in PgBouncer: the main one would get connections that refuse to write.

### Changing the main server

When another server takes the role of the main one, behind the same address, the API follows it without a restart. While
the server that it reaches only reads:

- a write answers `503`, with `Retry-After`;
- the reads go on;
- `GET /ready` stays `200`, and adds `"database": "read_only"` to its body.

The API then closes its connections, and the next ones follow `DATABASE_URL` to the new server.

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
Never change a file that was applied: write another one. The API never applies a migration when it starts.

> [!WARNING]
> MySQL commits by itself on `CREATE`, `ALTER` and `DROP`, so a failing file may leave its first statements
> applied there. Keep one change per file.

A migration that waits for a table for more than 2 seconds fails, so that a busy table never blocks the whole API behind
it: run `orbel migrate` again.

### Making an index on a large table

On PostgreSQL, `CREATE INDEX` stops the writes to its table until it ends. `CREATE INDEX CONCURRENTLY` does not, but
PostgreSQL refuses it in a transaction. Give it a file of its own, with one statement, whose first line says so:

```sql
-- orbel:no-transaction
CREATE INDEX CONCURRENTLY products_name ON products (name);
```

An index made `CONCURRENTLY` may last for a day. When the file fails, it may leave an invalid index: drop it, then run
`orbel migrate` again.

## Running SQL queries

A [table](./tables) reads and writes the rows of one model. For anything else, such as a sum or a join, the service
writes the SQL, and says how to read each row:

```kotlin
/** What a user spent. */
@Serializable
data class Total(
    val userId: UserId,
    val total: Double,
)
```

```kotlin
/** The users who spent this amount at least. */
suspend fun totalsPerUser(least: Double): List<Total> =
    app.database.query(
        "SELECT user_id, SUM(total) AS total FROM purchases GROUP BY user_id HAVING SUM(total) >= ?",
        least,
    ) { Total(UserId(it.long("user_id")), it.double("total")) }
```

A row gives a column by its name and its type: `text`, `long`, `double`, `boolean` and `instant`, or `textOrNull` for a
text that may be `NULL`.

> [!WARNING]
> Always give a value through a `?`, never inside the text of the query. A value written in the SQL lets a client
> change the query.

A statement that gives no row goes through `execute`, which tells how many rows it changed:

```kotlin
app.database.execute("UPDATE products SET price = price * ? WHERE published = ?", 1.1, true)
```

A query inside a [transaction](#transactions) is part of it.

## Transactions

Each write of a table is a transaction by itself. To group the writes of several tables, open one in the service:

```kotlin
/** Buys a product: a stock too low refuses it, and leaves everything as it was. */
suspend fun create(params: CreatePurchaseParams): Purchase =
    app.database.transaction {
        val product = products.reserve(params.productId, params.quantity)
        table.create(Purchase(params.userId, product.id, params.quantity, product.price * params.quantity))
    }
```

When the block throws, everything it wrote is rolled back: a purchase refused leaves the stock as it was. The tables
and the queries called inside the block join its transaction by themselves, those of another service included. A
transaction opened inside another one joins it.

## Seeding

Seeds fill the tables with fake rows, for development and demos. Each file of `database/seeds` holds the function of a
domain, which creates its rows through the service:

```kotlin
// database/seeds/Users.kt
package app.database.seeds

import app.users.CreateUserParams
import app.users.UserService
import com.orbelhq.orbel.foundation.Seeder

/** Adds 20 fake users. */
suspend fun seedUsers(seeder: Seeder) {
    val users = UserService(seeder.app)
    seeder.add("users", 20) { fake, number -> users.create(CreateUserParams("user$number@example.com", fake.name())) }
}
```

A seed goes through the service, so its rows keep the rules of the business. `bootstrap/Routes.kt` names the seeds in
the order that they run, and the `db seed` command runs them:

```kotlin
app.seeds(::seedUsers, ::seedProducts)
```

```bash
orbel db seed
```

`fake` gives `name()`, `word()`, `sentence(6)`, `number(1..100)`, `boolean()` and `pick(Status.entries)`. It gives the
same values on every run, so a demo always looks the same. `number` is the number of the row, from 1.

> [!NOTE]
> `orbel db seed` adds its rows on each run. When one is refused, such as an email already taken, none is stored: run it
> on a database that `orbel migrate` just created.
