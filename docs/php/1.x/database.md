# Database

`Orbel\Database\Database` runs SQL that you write, safely, and turns rows into typed objects. It is not
an ORM: there are no hidden queries, no lazy loading and no N+1.

## Connection

Set the connection in `.env`. SQLite, MySQL, MariaDB and PostgreSQL are supported.

```dotenv
DB_CONNECTION=pgsql      # sqlite, mysql or pgsql
DB_HOST=postgres
DB_PORT=5432
DB_DATABASE=app
DB_USERNAME=app
DB_PASSWORD=secret
```

With Docker, `orbel capsule:install --with=postgres` adds the service and these keys.

## Queries

Ask for `Database` in a constructor. Values always go through parameters, never into the SQL string.

```php
final readonly class ProductRepository
{
    public function __construct(private Database $db) {}

    public function cheap(int $max): array
    {
        return $this->db->select(
            'SELECT * FROM products WHERE price <= :max',
            ['max' => $max],
            Product::class,
        );
    }
}
```

| Method | What it does |
| --- | --- |
| `select($sql, $params, $class)` | Rows of any query, as arrays or as `$class` objects |
| `find($table, $id, $class)` | One row by id, or `null` |
| `first($table, $where, $class)` | The first row matching `['column' => value]` |
| `all($table, $where, $orderBy, $class)` | Every matching row |
| `insert($table, $values)` | Inserts a row, returns its id |
| `update($table, $id, $values)` | Changes some columns, returns the number of rows changed |
| `delete($table, $id)` | Deletes a row |
| `paginate($sql, $params, $page, $class)` | A `Paginated` list with its total |
| `transaction(fn (Database $db) => ...)` | Runs a callback in a transaction, rolled back on error |

Rows are hydrated into `readonly` classes through their constructor: each column fills the parameter
of the same name, and integers, floats, booleans, dates (`DateTimeImmutable`), backed enums and JSON
arrays are converted.

## Migrations

Migrations are plain SQL files in `database/migrations/`, applied in name order:

```sql
-- database/migrations/0001_create_products.sql
CREATE TABLE products (
    id INTEGER PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    price INTEGER NOT NULL
);
```

```bash
orbel migrate
```

Each file runs in a transaction and is recorded in the `migrations` table, so it runs only once. A file
that fails is rolled back and stays pending: fix it, then run `orbel migrate` again. MySQL commits by
itself on `CREATE`, `ALTER` and `DROP`, so there a failing file can leave its first statements applied:
keep one change per file.

The SQL is the one of your database. The `id` column is written `INTEGER PRIMARY KEY` for SQLite,
`SERIAL PRIMARY KEY` for PostgreSQL and `INT AUTO_INCREMENT PRIMARY KEY` for MySQL. Give a `UNIQUE` index
to every field with the `unique` rule: a write that a constraint refuses answers `409 Conflict`.

```bash
orbel make:migration create_orders   # creates database/migrations/0002_create_orders.sql
orbel migrate:status                 # lists each file, applied (with its date) or pending
```

## Fake data

Seeds fill the tables with fake rows, for demos and prototypes. Each file of `database/seeds/` receives
`$seed`:

```php
// database/seeds/users.php
use Orbel\Data\Fake;

$seed->table('users', 10, fn (Fake $fake): array => [
    'email' => $fake->email(),
    'name' => $fake->name(),
]);
```

```bash
orbel db:seed
```

The rows go through the storage of the application: JSON files, or the SQL tables with
`STORAGE_DRIVER=database`. `Fake` gives `name()`, `email()`, `word()`, `sentence()`, `number($min, $max)`,
`boolean()`, `date()` and `pick([...])`. It gives the same values on every run, so a demo always looks the
same. The callback also receives the number of the row, from 1: `fn (Fake $fake, int $n) => [...]`.
`orbel db:seed` adds its rows on each run: run it on a database that `orbel migrate` just created.
