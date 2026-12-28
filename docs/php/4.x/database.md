# Database

## Introduction

An Orbel project stores its data in a SQL database. It starts on SQLite, a file of the project with nothing to install, and
moves to PostgreSQL or MySQL with one setting. Your domains read and write [models](./tables), and any other query is one
that you write.

## Configuration

`DATABASE_URL`, in `.env`, is the address of the database:

```dotenv
DATABASE_URL=sqlite:storage/database.sqlite
```

| Database | Address |
| --- | --- |
| SQLite | `sqlite:storage/database.sqlite`, a path from the folder of the project |
| PostgreSQL | `postgres://user:password@localhost:5432/name` |
| MySQL | `mysql://user:password@localhost:3306/name` |

PostgreSQL needs the extensions `pgsql` and `sockets` of PHP, and MySQL needs `pdo_mysql`. The `Dockerfile` of the project
installs them.

Percent-encode a special character of the user, the password or the name, as in any URL: `p@ss` is written `p%40ss`. With
Docker, Capsule adds the server and writes the address for you, see [Docker](./docker#adding-a-database-server).

To encrypt the connection to a server and check its certificate, add the options of its driver:

```dotenv
DATABASE_URL="postgres://user:password@db.example.com:5432/name?sslmode=verify-full&sslrootcert=ca.pem"
```

For MySQL, the option is `?ssl-ca=ca.pem`.

### Reading a replica

A replica is a copy of the database, that its server keeps up to date. When the reads are too many for one server, send
some of them there. `DATABASE_READ_URL`, optional, is its address, on a server of the same kind, PostgreSQL or MySQL:

```dotenv
DATABASE_READ_URL=postgres://user:password@replica.example.com:5432/name
```

Nothing goes to the replica by itself: your code chooses, read by read:

```php
final readonly class ReportService
{
    public function __construct(private Entities $entities) {}

    /**
     * @return Page<Report>
     */
    public function page(PageRequest $page): Page
    {
        return $this->entities->replica()->page(Report::class, $page);
    }
}
```

`$database->replica()->select(...)` does the same for a query [in SQL](#sql).

A replica is late by a moment. Read there what may be a little old, such as a report or an export, and never what the
client has just written.

- Without `DATABASE_READ_URL`, `replica()` reads the database itself: the same code runs on your computer.
- Inside a transaction, it reads in the transaction, and sees its changes.
- It refuses to write, with or without the setting. SQL that writes inside a `select`, such as `INSERT ... RETURNING`, is
  refused by the server of the replica, and by SQLite. PostgreSQL and MySQL run it without the setting, and inside a
  transaction. A refusal answers `500`, as the code is wrong.
- While the replica is down, the routes that read it answer `503`. The others go on, and `/ready` stays `200`.
- A replica that is frozen, neither stopped nor answering, holds the workers that wait for it. On a server,
  [reserve workers](./docker#reserving-workers-for-the-replica) for these routes, so that the others go on.
- Give the replica a user that has the right to `SELECT` and no other.
- Each PHP worker opens at most one connection to the replica, and `DATABASE_TIMEOUT` limits its statements too.

> [!WARNING]
> The connections to a replica are set to only read. Behind a PgBouncer that shares a connection between transactions,
> give the replica a database of its own in PgBouncer: the main one would get connections that refuse to write.

### When the main server changes

After a failover, another server takes the place of the main one, at the same address. The workers find it by
themselves, without a restart: before each request, a worker checks that its server takes the writes, and tries
another connection, once a second at most, while it does not. Meanwhile:

- a write answers `503`, with `Retry-After`;
- the reads go on, on the server that only reads;
- `GET /ready` stays `200`, and says `"database": "read_only"`.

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

`make resource` writes the migration of its table. For any other change, the `make migration` command creates the next
numbered file, and you write its SQL:

```bash
orbel make migration add_stock_to_products   # database/migrations/0002_add_stock_to_products.sql
```

The SQL is the one of your database. By default, a table has an integer `id` that the database gives itself:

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

Each file runs in a transaction and is recorded in the `migrations` table, so it only runs once. A file that fails
is rolled back and stays pending: fix it, then run `orbel migrate` again. Never change a file that was applied: write
another one.

A statement that waits for a table for more than 5 seconds fails its file, so that a busy table never blocks the whole API
behind a migration: run `orbel migrate` again.

PostgreSQL refuses some statements in a transaction, such as `CREATE INDEX CONCURRENTLY`. Give them a file of their own, with
one statement, whose first line says so:

```sql
-- orbel:no-transaction
CREATE INDEX CONCURRENTLY products_name ON products (name);
```

> [!WARNING]
> MySQL commits by itself on `CREATE`, `ALTER` and `DROP`, so a failing file may leave its first statements
> applied there. Keep one change per file.

## Running queries

`page` lists the rows of one model with equal values. For anything else, such as a sum, a join or another condition, write
a class of the domain with a name of its own. The service of the domain receives it in its constructor.

### With the models

A query that gives models asks for `Entities`, and names its conditions with the `Criteria` of Doctrine:

```php
namespace App\Orders;

use Doctrine\Common\Collections\Criteria;
use Doctrine\Common\Collections\Order as Direction;
use Orbel\Doctrine\Entities;

final readonly class LargeOrders
{
    public function __construct(private Entities $entities) {}

    /**
     * @return list<Order>
     */
    public function above(int $least): array
    {
        $large = Criteria::create()
            ->where(Criteria::expr()->gte('total', $least))
            ->orderBy(['total' => Direction::Descending])
            ->setMaxResults(20);

        return $this->entities->store()->getRepository(Order::class)->matching($large)->getValues();
    }
}
```

For a join, `store()->createQueryBuilder()` writes the query of Doctrine.

### In SQL {#sql}

A query that gives other rows asks for `Orbel\Database\Database`:

```php
namespace App\Orders;

use Orbel\Database\Database;

final readonly class OrderTotals
{
    public function __construct(private Database $database) {}

    /**
     * @return list<array<string, mixed>>
     */
    public function perUser(int $least): array
    {
        return $this->database->select(
            'SELECT user_id, SUM(total) AS total FROM orders GROUP BY user_id HAVING SUM(total) >= ?',
            [$least],
        );
    }
}
```

| Method | What it does |
| --- | --- |
| `select($sql, $values)` | Gives the rows of a query, as arrays |
| `run($sql, $values)` | Runs a statement that changes rows, and gives how many it changed |
| `lastId()` | The id that the last `INSERT` gave |
| `transaction($work)` | Runs a closure in a transaction |

The values always go through the placeholders, never into the text of the query. The placeholders are `?` with a list of
values, or names with an array: `WHERE price < :most` with `['most' => 50]`. `select` and `run` take one statement.

Both kinds of queries share one connection and one transaction.

> [!NOTE]
> SQLite receives a decimal as a text. To compare it with what the database computes, write `CAST(? AS REAL)`:
> `HAVING AVG(price) > CAST(? AS REAL)`. An integer needs nothing.

### Limiting the time of a statement

A statement of a request stops after 30 seconds, and the request answers `503`. `DATABASE_TIMEOUT` changes this limit, in
seconds, and `0` removes it:

```dotenv
DATABASE_TIMEOUT=10
```

The commands, the migrations and the seeds have no limit. MySQL stops a `SELECT` and the wait for a row, not a change that
runs, and SQLite stops nothing.

> [!NOTE]
> Behind a PgBouncer that shares a connection between transactions, set `DATABASE_TIMEOUT=0` and give the limit to the user
> of the database: `ALTER ROLE app SET statement_timeout = '30s'`.

## Transactions

Every write of a model is in a [transaction](./tables#writing). To group the writes of several domains, call their services
inside one:

```php
public function create(CreateOrderParams $params): Order
{
    return $this->entities->transaction(function (EntityManagerInterface $store) use ($params): Order {
        $this->products->reserve($params->product_id, $params->quantity);

        $order = $this->entities->fill(new Order(), $params);
        $store->persist($order);

        return $order;
    });
}
```

When the closure throws, everything it wrote is rolled back: an order refused leaves the stock as it was. A transaction
opened inside another one joins it. An error always leaves the outer transaction: never catch one inside to go on with the
writes.

## Seeding

Seeds fill the tables with fake rows, for development and demos. Each file of `database/seeds`, such as
`0001_users.php`, returns a function that receives the `Seeder`, and the services that create the rows:

```php
<?php

declare(strict_types=1);

use App\Users\CreateUserParams;
use App\Users\User;
use App\Users\UserService;
use Orbel\Data\Fake;
use Orbel\Data\Seeder;

return static function (Seeder $seeder, UserService $users): void {
    $seeder->add('users', 10, static fn(Fake $fake, int $number): User => $users->create(CreateUserParams::of([
        'email' => sprintf('user%d@example.com', $number),
        'name' => $fake->name(),
    ])));
};
```

A seed goes through the service, so its rows keep the rules of the business and of the params.

The next command writes a seed that you complete, here `0002_products.php`:

```bash
orbel make seed products
```

The `db seed` command runs every file of the folder in the order of the numbers, so a seed comes after those whose rows
it needs:

```bash
orbel db seed
```

`Fake` gives `name()`, `email()`, `word()`, `sentence(6)`, `number(1, 100)`, `boolean()`, `date()` and
`pick(['draft', 'published'])`. It gives the same values on every run, so a demo always looks the same. `$number` is the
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
