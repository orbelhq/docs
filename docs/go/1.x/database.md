# Database

By default, tables are JSON files in `storage/data`: enough to design and try an API. Move them to a database
with two lines of `.env`:

```ini
DATABASE_URL=sqlite:storage/database.sqlite
STORAGE_DRIVER=database
```

| `DATABASE_URL` | Driver to import in `routes/api.go` |
| --- | --- |
| `sqlite:storage/database.sqlite` | `modernc.org/sqlite` (in the skeleton) |
| `postgres://user:password@host:5432/name` | `github.com/jackc/pgx/v5/stdlib` |
| `mysql://user:password@host:3306/name` | `github.com/go-sql-driver/mysql` |

The core depends on no driver: import the one of your database in place of SQLite.

## Migrations

```bash
orbel make migration create_products   # database/migrations/0002_create_products.sql
orbel migrate                          # applies the new files, each in a transaction
orbel migrate status                   # applied or pending
```

A migration is plain SQL:

```sql
CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(80) NOT NULL UNIQUE,
    price REAL NOT NULL
);
```

A table has an integer `id` primary key. A migration already applied is never edited: add a new one.

## Queries

`app.DB()` is a `*sql.DB`, given to the `Service` that needs it. Values always go through placeholders:

```go
rows, err := s.db.QueryContext(ctx, "SELECT id, name FROM products WHERE price <= ?", highest)
```

PostgreSQL writes them `$1`, `$2`. `app.Dialect()` tells which database is open. Paginate every list.

## Seeds

```bash
orbel db seed
```

It runs the seeds added with `app.AddSeeds`. See [Services and tables](./services).
