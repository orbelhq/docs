# Models and tables

## Introduction

A model is a plain class that holds the fields of a record and the rules that it keeps by itself. A table reads and writes
those models in the SQL table of the same name. The table stays inside the service of its domain: the controllers and the
other domains call the service, and never see the storage.

## Defining models

A model is a `final readonly` class marked `#[Model]`. Its fields are typed public properties, and it has no
constructor. It knows nothing of the storage nor of JSON:

```php
namespace App\Users;

use DateTimeImmutable;
use Orbel\Data\Model;
use Orbel\Data\Unique;

#[Model]
final readonly class User
{
    public int $id;

    #[Unique]
    public string $email;

    public string $name;

    public bool $active;

    public ?DateTimeImmutable $born_at;
}
```

Orbel fills the properties from a row, by name, and converts each value to its type: an `int`, a `float`, a `bool`, a
`DateTimeImmutable`, a backed enum, or an `array` stored as JSON. A field that allows `null`, such as `$born_at`, may be
missing from the row and is then `null`. Any other missing field is an error, and a model has no default values.

To build a model from an array of fields, such as in a test, call `Model::make`:

```php
$user = Model::make(User::class, ['id' => 1, 'email' => 'ada@example.com', 'name' => 'Ada', 'active' => true]);
```

## Opening a table

The service of a domain asks for `Orbel\Data\Tables`, and opens the table of its model:

```php
namespace App\Users;

use Orbel\Data\Table;
use Orbel\Data\Tables;

final readonly class UserService
{
    /** @var Table<User> */
    private Table $table;

    public function __construct(Tables $tables)
    {
        $this->table = $tables->of(User::class);
    }

    public function find(int $id): User
    {
        return $this->table->find($id);
    }
}
```

The table takes its name from the model: `User` is stored in `users`, and `OrderLine` in `order_lines`. A
[migration](./database#migrations) creates it.

## Reading and writing

| Method | What it does |
| --- | --- |
| `find($id)` | Gives the model; `404` when it does not exist |
| `first(['email' => $email])` | Gives the first model with these values, or `null` |
| `findMany($ids)` | Gives the models of these ids, keyed by id, in one read |
| `paginate($page, $query)` | Gives a [page](./responses#pagination) of models, filtered and sorted by the query |
| `create($values)` | Stores a new row, and gives the model with its `id` |
| `update($id, $values, $check)` | Changes the fields given and keeps the others; `404` when it does not exist |
| `change($id, $rule)` | Applies a [business rule](#business-rules) |
| `delete($id, $check)` | Removes the row; `404` when it does not exist |

The values are the params of the request, or an array. The `404` reads `Nothing in users has the id 7.`, so your code has no check
to write. The optional check of a write serves [`If-Match`](./http#concurrent-changes-with-if-match).

## Business rules

A rule on what is stored is a method of the model. It gives the fields to change, or throws a `RefusedException`, which
the client receives as a `409`:

```php
/**
 * @return array{active: bool}
 */
public function deactivated(): array
{
    return $this->active
        ? ['active' => false]
        : throw new RefusedException('The user is already deactivated.');
}
```

The service applies it with `change`, which reads the row, runs the rule and writes the result in one step:

```php
public function deactivate(int $id): User
{
    return $this->table->change($id, static fn(User $user): array => $user->deactivated());
}
```

The row is held between the read and the write. So when two requests arrive at once, the second one sees what the first
one stored, and is refused. Use `change` whenever a write depends on what is stored, such as a stock that must not go
below zero:

```php
// src/Products/Product.php
/**
 * @return array{stock: int}
 */
public function reserved(int $quantity): array
{
    return $this->stock >= $quantity
        ? ['stock' => $this->stock - $quantity]
        : throw new RefusedException('The stock is too low.');
}
```

A rule that reads nothing but the model is tested without HTTP nor a database.

## Ids that the domain gives

By default, the database gives an integer to each new row. A model whose id is a text gives its own, such as a UUID that
exists before the row is stored:

```php
#[Model]
final readonly class Order
{
    public string $id;

    public int $total;
}
```

Its column is `id CHAR(36) PRIMARY KEY` in the migration, and `create` receives the id with the other values. Every method
of the table takes it, and the route says `{id:uuid}`:

```php
$order = $this->table->create(['id' => $id, 'total' => 600]);
$order = $this->table->find($id);
```

## Unique fields

Mark a field that only one row may have with `#[Unique]`, as `$email` above, and give its column a `UNIQUE` constraint in
the migration:

```sql
email VARCHAR(254) NOT NULL UNIQUE
```

A value already taken then answers `422` with the name of the field. The constraint decides between two requests that send
the same value at the same moment: one passes, the other receives the same `422`.

## Related models

There is no relation to declare. An order belongs to a user through its `user_id`. The service of the orders lists those of
a user from its own table, and asks the service of the users for the other side:

```php
// The orders of a user
$orders = $this->table->paginate($page, ['user_id' => $user_id]);

// The user of one order
$user = $this->users->find($order->user_id);
```

### Avoiding one read per row

To show the users of a whole page of orders, read them all at once with `findMany`, instead of one read per order. The
table belongs to the users, so their service has a method that calls it:

```php
// src/Users/UserService.php
/**
 * @param list<int> $ids
 *
 * @return array<int, User>
 */
public function findMany(array $ids): array
{
    return $this->table->findMany($ids);
}
```

The service of the orders then finds each user by its id:

```php
$ids = array_map(static fn(Order $order): int => $order->user_id, $orders->rows);
$users = $this->users->findMany($ids);   // $users[$order->user_id]
```
