# Database

## Introduction

`Orbel\Database\Database` runs the SQL that you write, safely, and turns the rows into typed objects. It is not an
ORM: there are no hidden queries, no lazy loading and no N+1 queries. What you write is what runs.

Orbel supports SQLite, MySQL, MariaDB and PostgreSQL.

### Configuration

The connection is set in `.env`:

```dotenv
DB_CONNECTION=pgsql      # sqlite, mysql or pgsql
DB_HOST=postgres
DB_PORT=5432
DB_DATABASE=app
DB_USERNAME=app
DB_PASSWORD=secret
```

With Docker, `orbel capsule:install --with=postgres` adds the service and these keys for you.

To encrypt the connection, set `DB_SSL_MODE` (PostgreSQL) and `DB_SSL_CA` (PostgreSQL and MySQL, which then
checks the certificate of the server). TLS stays off while they are not set.

## Running SQL queries

Ask for `Database` in a constructor. The values of a query always go through parameters, never into the SQL
string:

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

The `Database` class offers a method for each common query:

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

### From rows to objects

Rows are hydrated into `readonly` classes through their constructor: each column fills the parameter of the same
name. Integers, floats, booleans, dates (`DateTimeImmutable`), backed enums and JSON arrays are converted. A field
typed `int` refuses a number with a fraction, such as `"7.5"`.

## Database transactions

The `transaction` method runs a closure in a transaction. When the closure throws, the transaction is rolled back:

```php
$this->db->transaction(function (Database $db): void {
    $db->insert('orders', ['user_id' => $userId]);
    $db->update('users', $userId, ['last_order_at' => $now]);
});
```

A transaction opened inside another one joins it.

## Migrations

Migrations are plain SQL files in `database/migrations`, applied in the order of their names:

```sql
-- database/migrations/0001_create_products.sql
CREATE TABLE products (
    id INTEGER PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    price INTEGER NOT NULL
);
```

### Writing migrations

The `make:migration` command creates the next numbered file:

```bash
orbel make:migration create_orders   # database/migrations/0002_create_orders.sql
```

The SQL is the one of your database. The `id` column is written `INTEGER PRIMARY KEY` for SQLite,
`SERIAL PRIMARY KEY` for PostgreSQL and `INT AUTO_INCREMENT PRIMARY KEY` for MySQL. Give a `UNIQUE` index to every
field with the `unique` rule: a write that a constraint refuses answers `409 Conflict`.

### Running migrations

To apply the pending migrations, run the `migrate` command. `migrate:status` lists each file, applied with its date
or pending:

```bash
orbel migrate
orbel migrate:status
```

Each file runs in a transaction and is recorded in the `migrations` table, so it only runs once. A file that fails
is rolled back and stays pending: fix it, then run `orbel migrate` again.

> [!WARNING]
> MySQL commits by itself on `CREATE`, `ALTER` and `DROP`, so a failing file may leave its first statements
> applied there. Keep one change per file.

## Seeding

Seeds fill the tables with fake rows, for development and demos. Each file of `database/seeds` returns a function
that receives the `Seeder`:

```php
<?php

declare(strict_types=1);

use Orbel\Data\Fake;
use Orbel\Data\Seeder;

return static function (Seeder $seed): void {
    $seed->table('users', 10, static fn(Fake $fake): array => [
        'email' => $fake->email(),
        'name' => $fake->name(),
    ]);
};
```

Then run the seeders:

```bash
orbel db:seed
```

The rows go through the storage of the application: JSON files, or the SQL tables with `STORAGE_DRIVER=database`.
`Fake` gives `name()`, `email()`, `word()`, `sentence()`, `number($min, $max)`, `boolean()`, `date()` and
`pick([...])`. It gives the same values on every run, so a demo always looks the same. The closure also receives
the number of the row, from 1: `fn (Fake $fake, int $n) => [...]`.

> [!NOTE]
> `orbel db:seed` adds its rows on each run. Run it on a database that `orbel migrate` just created.
