# Database

## Introduction

By default, the tables of an Orbel project are JSON files in `storage/data`, which is enough to start an
API. When you need a real database, two lines of `.env` move the tables to SQLite, PostgreSQL or MySQL. The code of
your services does not change.

The JSON files are made for small tables and one instance of the API. A table takes 8 MiB at most: beyond, a create or
an update answers `507`. Reads and deletes still work. Before you put the API online, move to a database.

## Configuration

Set the URL of the database, and tell the storage to use it:

```ini
DATABASE_URL=sqlite:storage/database.sqlite
STORAGE_DRIVER=database
```

The core depends on no driver. Import the one of your database in `routes/api.go`, in place of SQLite:

| `DATABASE_URL` | Driver to import in `routes/api.go` |
| --- | --- |
| `sqlite:storage/database.sqlite` | `modernc.org/sqlite` (in the skeleton) |
| `postgres://user:password@host:5432/name` | `github.com/jackc/pgx/v5/stdlib` |
| `mysql://user:password@host:3306/name` | `github.com/go-sql-driver/mysql` |

## Migrations

Migrations are plain SQL files in `database/migrations`. A table has an integer `id` primary key:

```sql
CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(80) NOT NULL UNIQUE,
    price REAL NOT NULL
);
```

### Writing migrations

The `make migration` command creates the next numbered file:

```bash
orbel make migration create_products   # database/migrations/0002_create_products.sql
```

> [!WARNING]
> A migration already applied is never edited. To change a table, add a new migration.

### Running migrations

The `migrate` command applies the new files, each in a transaction. `migrate status` lists each file, applied or
pending:

```bash
orbel migrate
orbel migrate status
```

## Running SQL queries

Most code reads and writes through the [tables of its service](./services). For a query of your own, `app.DB()` is
a `*sql.DB`: give it to the `Service` that needs it. The values always go through placeholders:

```go
rows, err := s.db.QueryContext(ctx, "SELECT id, name FROM products WHERE price <= ?", highest)
```

PostgreSQL writes the placeholders `$1`, `$2`, and `app.Dialect()` tells which database is open. Paginate every
list.

## Seeding

The `db seed` command fills the tables with the seeds added with `app.AddSeeds`:

```bash
orbel db seed
```

To write a seed, see [Services and tables](./services#seeding).
