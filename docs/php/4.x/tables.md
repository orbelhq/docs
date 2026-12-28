# Models and tables

## Introduction

A model is a plain class that holds the fields of a record and the rules that it keeps by itself. Doctrine ORM stores it in
the SQL table of the same name, on the connection of Orbel. The storage stays inside the service of its domain: the
controllers and the other domains call the service, and never see the storage.

A new project has the package that ties both together, `orbel/doctrine`. There is nothing to configure.

## Defining models

A model is a `final` class marked `#[Model]` and `#[Entity]`. Each field is a typed property marked `#[Column]`, which
everyone reads and only the class changes. The model has no constructor, and knows nothing of JSON:

```php
namespace App\Users;

use DateTimeImmutable;
use Doctrine\ORM\Mapping\Column;
use Doctrine\ORM\Mapping\Entity;
use Doctrine\ORM\Mapping\GeneratedValue;
use Doctrine\ORM\Mapping\Id;
use Orbel\Data\Model;

#[Model]
#[Entity]
final class User
{
    #[Id, GeneratedValue, Column]
    public private(set) int $id;

    #[Column]
    public private(set) string $email;

    #[Column]
    public private(set) string $name;

    #[Column]
    public private(set) bool $active = true;

    #[Column]
    public private(set) ?DateTimeImmutable $born_at = null;
}
```

The type of a property is the type of its value: an `int`, a `float`, a `bool`, a `string`, a `DateTimeImmutable`, kept in
UTC, a backed enum, or an `array` stored as JSON. A field that a new row has before anyone gives it one, such as `$active`,
has its value in the class.

The table takes its name from the model: `User` is stored in `users`, and `OrderLine` in `order_lines`. A field is
stored in the column of its name. A [migration](./database#migrations) creates the table: never run a command of Doctrine
that writes one.

## Opening the storage

The service of a domain asks for `Orbel\Doctrine\Entities`:

```php
namespace App\Users;

use Orbel\Doctrine\Entities;
use Orbel\Domain\NotFoundException;

final readonly class UserService
{
    public function __construct(private Entities $entities) {}

    public function find(int $id): User
    {
        return $this->entities->store()->find(User::class, $id) ?? throw self::unknown($id);
    }

    private static function unknown(int $id): NotFoundException
    {
        return new NotFoundException(sprintf('Nothing in users has the id %d.', $id));
    }
}
```

| Method | What it does |
| --- | --- |
| `store()` | Gives the `EntityManagerInterface` of Doctrine, to read |
| `page(User::class, $page, $params)` | Gives a [page](./responses#pagination) of models, filtered and sorted by the params |
| `transaction($work)` | Runs a closure in a transaction, then writes what it changed |
| `fill($user, $params)` | Gives a model the fields of a request, and keeps those that it did not send |
| `replica()` | The same, read in the [replica](./database#reading-a-replica) |

`orbel make resource` writes a service with its five use cases, on these methods.

## Reading

`store()` reads a model by its id, or by its values:

```php
$store = $this->entities->store();

$user = $store->find(User::class, $id);                                          // or null
$user = $store->getRepository(User::class)->findOneBy(['email' => $email]);      // or null
$users = $store->getRepository(User::class)->findBy(['id' => $ids]);             // a list, in one read
```

A `NotFoundException` answers `404`. For a list with other conditions, write a [query](./database#running-queries).

> [!NOTE]
> A store remembers the models that it read. Ask for `store()` each time you read, and never keep one in a property.

## Writing

Every write is in `transaction()`, which gives the store to your closure. What the closure changed is written at its end:

```php
public function create(CreateUserParams $params): User
{
    return $this->entities->transaction(function (EntityManagerInterface $store) use ($params): User {
        $user = $this->entities->fill(new User(), $params);
        $store->persist($user);

        return $user;
    });
}
```

To change or to delete a row, read it in the transaction with `LockMode::PESSIMISTIC_WRITE`: no other request changes it
before the end. The service that `orbel make resource` writes has a method for it, `held`, which also runs the check of
[`If-Match`](./http#concurrent-changes-with-if-match):

```php
/**
 * @param (Closure(User): void)|null $check
 */
private static function held(EntityManagerInterface $store, int $id, ?Closure $check): User
{
    $user = $store->find(User::class, $id, LockMode::PESSIMISTIC_WRITE) ?? throw self::unknown($id);

    if ($check !== null) {
        $check($user);
    }

    return $user;
}
```

A change is then short, and so is a deletion:

```php
public function update(int $id, UpdateUserParams $params, ?Closure $check = null): User
{
    return $this->entities->transaction(
        fn(EntityManagerInterface $store): User => $this->entities->fill(self::held($store, $id, $check), $params),
    );
}

public function delete(int $id, ?Closure $check = null): void
{
    $this->entities->transaction(
        static fn(EntityManagerInterface $store) => $store->remove(self::held($store, $id, $check)),
    );
}
```

`fill` takes the fields of the model only. Give it an array for a field that the request sends in another form:
`[...$params, 'photo' => $path]`.

> [!WARNING]
> A model changed out of `transaction()` is not stored, and nothing says so. Change only the one that you read in the
> transaction.

## Business rules

A rule on what is stored is a method of the model. It changes the fields, or throws a `RefusedException`, which the client
receives as a `409`:

```php
public function deactivate(): void
{
    if (!$this->active) {
        throw new RefusedException('The user is already deactivated.');
    }

    $this->active = false;
}
```

The service calls it on the row that it holds:

```php
public function deactivate(int $id, ?Closure $check = null): User
{
    return $this->entities->transaction(static function (EntityManagerInterface $store) use ($id, $check): User {
        $user = self::held($store, $id, $check);
        $user->deactivate();

        return $user;
    });
}
```

So when two requests arrive at once, the second one sees what the first one stored, and is refused. Hold the row whenever
a write depends on what is stored, such as a stock that must not go below zero:

```php
// src/Products/Product.php
public function reserve(int $quantity): void
{
    if ($this->stock < $quantity) {
        throw new RefusedException('The stock is too low.');
    }

    $this->stock -= $quantity;
}
```

A rule that reads nothing but the model is [tested](./testing#testing-a-business-rule) without HTTP nor a database.

## Ids that the domain gives

By default, the database gives an integer to each new row. A model whose id is a text gives its own, such as a UUID that
exists before the row is stored. Leave out `GeneratedValue`:

```php
#[Model]
#[Entity]
final class Order
{
    #[Id, Column]
    public private(set) string $id;

    #[Column]
    public private(set) int $total;
}
```

Its column is `id CHAR(36) PRIMARY KEY` in the migration, and the route says `{id:uuid}`. Give the id with the other
values:

```php
$order = $this->entities->fill(new Order(), ['id' => $id, 'total' => 600]);
$store->persist($order);
```

## Unique values

Give the column of a value that only one row may have a `UNIQUE` constraint, in the migration:

```sql
email VARCHAR(254) NOT NULL UNIQUE
```

A value already taken then answers `409`. To name the field with a `422`, look for the value first, in the same transaction,
and throw a `TakenException` of `Orbel\Domain`:

```php
private static function unique(EntityManagerInterface $store, User $user): User
{
    $same = $store->getRepository(User::class)->findOneBy(['email' => $user->email]);

    return $same === null || $same === $user ? $user : throw new TakenException('email');
}
```

`create` and `update` pass the model that they filled to `unique`. When two requests send the same value at the same moment,
the constraint decides: one passes, the other receives the `409`.

## Related models

A model holds the id of one of another domain. An order belongs to a user through its `user_id`. The service of the orders
lists those of a user from its own table, and asks the service of the users for the other side:

```php
// The orders of a user
$orders = $this->entities->page(Order::class, $page, ['user_id' => $user_id]);

// The user of one order
$user = $this->users->find($order->user_id);
```

Two models of one domain, such as an order and its lines, may use the relations of Doctrine, such as `#[ManyToOne]`.

A transaction that adds a line and changes its order holds the order first, with `LockMode::PESSIMISTIC_WRITE`. Two requests
that add their line first may wait for each other, and one of them then answers `503`.

### Avoiding one read per row

To show the users of a whole page of orders, read them all at once, instead of one read per order. The table belongs to the
users, so their service has a method for it:

```php
// src/Users/UserService.php
/**
 * @param list<int> $ids
 *
 * @return array<int, User> by id
 */
public function findMany(array $ids): array
{
    $users = $this->entities->store()->getRepository(User::class)->findBy(['id' => $ids]);

    return array_column($users, null, 'id');
}
```

The service of the orders then finds each user by its id:

```php
$ids = array_map(static fn(Order $order): int => $order->user_id, $orders->rows);
$users = $this->users->findMany($ids);   // $users[$order->user_id]
```

## Using another library

Doctrine is the default, and the core of Orbel does not depend on it. A query builder or another library runs on the
[`Database`](./database#sql) of Orbel, with its `select`, `run` and `transaction` methods. It then shares the connection and
the transaction of the request, and `orbel check` holds your code to the same roles.
