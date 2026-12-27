# Database

## Introduction

An Orbel project stores its data in a SQL database. It starts on SQLite, a file of the project with nothing to install,
and moves to PostgreSQL, MySQL or MariaDB with one setting and one driver. Your domains read and write
[typed tables](./tables), and any other query is the SQL that you write: there are no hidden queries and no lazy loading.

## Configuration

`DATABASE_URL`, in `.env`, is the address of the database:

```ini
DATABASE_URL=sqlite:storage/database.sqlite
```

| Database | Address |
| --- | --- |
| SQLite | `sqlite:storage/database.sqlite`, a path from the folder of the project |
| PostgreSQL | `postgres://user:password@localhost:5432/name` |
| MySQL, or MariaDB from 11.4 | `mysql://user:password@localhost:3306/name` |

Percent-encode a special character of the user, the password or the name, as in any URL: `p@ss` is written `p%40ss`.

### Using PostgreSQL or MySQL

The framework needs nothing but the standard library, so the project imports the driver of its database. The code of the
domains stays the same:

1. Install the driver, `go get github.com/jackc/pgx/v5` for PostgreSQL or `go get github.com/go-sql-driver/mysql` for
   MySQL and MariaDB.
2. Import it in `bootstrap/app.go`, in place of that of SQLite. Then run `go mod tidy` and `gofmt -w bootstrap/app.go`,
   which sorts the imports.
3. Set `DATABASE_URL`, and write the [migrations](#writing-migrations) in the SQL of the database.
4. Create the [database of the tests](./testing#the-database-of-the-tests).

::: code-group

```go [PostgreSQL]
import _ "github.com/jackc/pgx/v5/stdlib"
```

```go [MySQL, MariaDB]
import _ "github.com/go-sql-driver/mysql"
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

The database applies this limit itself. When it no longer answers at all, the request ends with its
[own deadline](./configuration#timeouts).

### Reading a replica

A replica is a copy of the database, that its server keeps up to date. When the reads are too many for one server, send
some of them there. `DATABASE_READ_URL`, optional, is its address, on a server of the same kind, PostgreSQL or MySQL:

```ini
DATABASE_READ_URL=postgres://user:password@replica.example.com:5432/name
```

Nothing goes to the replica by itself: your code chooses, table by table:

```go
products := store.NewTable[Product](app.Storage())
reports := store.NewTable[Report](app.Storage().Replica())
```

`app.Storage().Replica().Connection(ctx)` does the same for a [query](#running-sql-queries).

A replica is late by a moment. Read there what may be a little old, such as a report or an export, and never what the
client has just written.

- Without `DATABASE_READ_URL`, `Replica()` reads the database itself: the same code runs on your computer.
- Inside a transaction, it reads in the transaction, and sees its changes.
- It refuses to write, with or without the setting. SQL that writes inside a `QueryContext`, such as `INSERT ...
  RETURNING`, is refused by the server of the replica only: not without the setting, nor inside a transaction.
- While the replica is down, the routes that read it answer `503`. The others go on, and `/ready` stays `200`. The
  [log](./logging) names the replica in its errors, and has a warning when it does not answer as the API starts.
- It has as many [connections](#connections) of its own as the database, and the same limit on its [slow
  statements](#slow-statements). `app.ReplicaDB().Stats()` gives the state of those connections, for your metrics.

> [!WARNING]
> The connections to a replica are set to only read. Behind a PgBouncer that shares a connection between transactions,
> give the replica a database of its own in PgBouncer: the main one would get connections that refuse to write.

### Changing the main server

When another server of PostgreSQL or MySQL takes the role of the main one, behind the same address, the API follows it
without a restart:

- While the server that it reaches refuses the writes, they answer `503` with `Retry-After`. The reads go on.
- `GET /ready` stays `200` and adds `"database": "read_only"` to its body. A change that it sees writes a warning in the
  [log](./logging).
- Once the address leads to a server that takes the writes, they pass again. The API opens its connections anew, at most
  once a second.

A request whose connection breaks before the answer gives `503` without `Retry-After`: its change may be made. Read what
is stored before you send it again.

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
| MySQL, MariaDB | `id BIGINT AUTO_INCREMENT PRIMARY KEY` |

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

### Making an index on a large table

On PostgreSQL, `CREATE INDEX` stops the writes to its table until it ends. `CREATE INDEX CONCURRENTLY` does not, but
PostgreSQL refuses it in a transaction. Give it a file of its own, with one statement, whose first line says so:

```sql
-- orbel:no-transaction
CREATE INDEX CONCURRENTLY products_name ON products (name);
```

An index made, dropped or built again `CONCURRENTLY` waits as long as it needs. Any other statement gives up after 5
seconds behind a transaction that holds its table, as in the other files. When the file fails, it may leave its work
half done, such as an invalid index: undo it, then run `orbel migrate` again. MySQL and SQLite ignore the first line.

> [!WARNING]
> Run such a file on PostgreSQL itself, not through a PgBouncer that shares a connection between transactions: the lock
> that keeps two runs apart would stay after the run.

### Migrating while the API runs

A migration that changes a table waits for the transactions that use it, and every new query on that table waits behind
the migration. On PostgreSQL and MySQL, it therefore gives up after 5 seconds: the API goes on, and the file stays
pending. Run `orbel migrate` again once the long transaction is over.

A file that must wait longer says so in its first line:

::: code-group

```sql [PostgreSQL]
SET LOCAL lock_timeout = '30s';
ALTER TABLE products ADD COLUMN stock INTEGER;
```

```sql [MySQL]
SET SESSION lock_wait_timeout = 30;
ALTER TABLE products ADD COLUMN stock INTEGER;
```

:::

## Running SQL queries

A [table](./tables) reads and writes the rows of one model. For anything else, such as a sum or a join, the service
keeps the storage of its constructor, whose `Connection` gives the standard methods of `database/sql`:

```go
// Total is what a user spent.
type Total struct {
	UserID int     `json:"user_id"`
	Total  float64 `json:"total"`
}

// TotalsPerUser are the users who spent this amount at least.
func (s *Service) TotalsPerUser(ctx context.Context, least float64) ([]Total, error) {
	const query = "SELECT user_id, SUM(total) FROM orders GROUP BY user_id HAVING SUM(total) >= ?"

	rows, err := s.storage.Connection(ctx).QueryContext(ctx, query, least)
	if err != nil {
		return nil, fmt.Errorf("read the totals: %w", err)
	}

	defer func() { _ = rows.Close() }()

	return readTotals(rows)
}

func readTotals(rows *sql.Rows) ([]Total, error) {
	totals := []Total{}

	for rows.Next() {
		var total Total
		if err := rows.Scan(&total.UserID, &total.Total); err != nil {
			return nil, fmt.Errorf("read a total: %w", err)
		}

		totals = append(totals, total)
	}

	return totals, rows.Err()
}
```

The values always go through the placeholders, never into the text of the query. A placeholder is `?` on SQLite and
MySQL, and `$1` on PostgreSQL. `Connection` takes the context because it knows the transaction that runs in it: a query
inside a transaction is part of it.

### Using the driver

For what only the driver does, such as the `COPY` of PostgreSQL, take a connection with `Conn`, and ask
`database.DriverConn` for the one of the driver:

```go
conn, err := app.DB().Conn(ctx)
if err != nil {
	return err
}
defer conn.Close()

return conn.Raw(func(driverConn any) error {
	connection := database.DriverConn(driverConn).(*stdlib.Conn).Conn()
	_, err := connection.CopyFrom(ctx, pgx.Identifier{"products"}, []string{"name"}, pgx.CopyFromRows(rows))

	return err
})
```

### Writes of SQLite in order

SQLite makes one write at a time. The writes of the tables already wait for their turn, in the order in which they came.
If the project writes on `app.DB()` itself, give the whole write to `InTurn`, up to its commit:

```go
db := app.DB()

err := db.InTurn(ctx, func() error {
	_, err := db.ExecContext(ctx, "DELETE FROM visits WHERE seen_at < ?", limit)

	return err
})
```

A write that waits for more than 5 seconds fails, with an error that `db.IsBusy(err)` tells. Never open a turn inside
another one, nor call a table there: it would wait for its own end. On PostgreSQL and MySQL, the write runs at once.

## Transactions

Each write of a table is a transaction by itself. To group the writes of several tables, open one in the service:

```go
// Create places an order: a stock too low refuses it, and leaves everything as it was.
func (s *Service) Create(ctx context.Context, in CreateParams) (Order, error) {
	var order Order

	err := s.storage.Transaction(ctx, func(ctx context.Context) error {
		product, err := s.products.Reserve(ctx, in.ProductID, in.Quantity)
		if err != nil {
			return err
		}

		order, err = s.table.Create(ctx, Order{
			UserID: in.UserID, ProductID: product.ID, Quantity: in.Quantity,
			Total: product.Price * float64(in.Quantity),
		})

		return err
	})

	return order, err
}
```

When the function returns an error, everything it wrote is rolled back: an order refused leaves the stock as it was. The
transaction travels in the context, so give each call the `ctx` that the function receives. A transaction opened inside
another one joins it.

## Seeding

Seeds fill the tables with fake rows, for development and demos. Each file of `database/seeds` holds the function of a
domain, which creates its rows through the service:

```go
package seeds

import (
	"context"
	"fmt"

	"github.com/orbelhq/go-framework/v2/store"

	"app/internal/users"
)

// Users adds 20 fake users.
func Users(ctx context.Context, seeder *store.Seeder) error {
	service := users.NewService(seeder.Storage())

	return seeder.Add("users", 20, func(fake *store.Fake, n int) error {
		_, err := service.Create(ctx, users.CreateParams{Email: fmt.Sprintf("user%d@example.com", n), Name: fake.Name()})

		return err
	})
}
```

A seed goes through the service, so its rows keep the rules of the business.

The next command writes a seed that you complete, and adds it to `app.Seeds` in `bootstrap/app.go`:

```bash
orbel make seed products
```

```go
app.Seeds(seeds.Users, seeds.Products)
```

The `db seed` command runs them in that order, so a seed comes after those whose rows it needs:

```bash
orbel db seed
```

`Fake` gives `Name()`, `Email()`, `Word()`, `Sentence(6)`, `Number(1, 100)`, `Bool()`, `Date()` and `store.Pick(fake,
[]string{"draft", "published"})`. It gives the same values on every run, so a demo always looks the same. `n` is the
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
