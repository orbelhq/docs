# Models and repositories

## Models

A model is a `final readonly` class with promoted public properties. It knows nothing about storage
or JSON.

```php
namespace App\Users;

final readonly class User
{
    public function __construct(
        public int $id,
        public string $email,
        public string $name,
    ) {}
}
```

## Repositories

A repository extends `Orbel\Data\Repository` and names its model. The container injects it wherever
it is asked for.

```php
namespace App\Users;

use Orbel\Data\Repository;

/** @extends Repository<User> */
final class UserRepository extends Repository
{
    protected string $model = User::class;
}
```

| Method | Returns |
| --- | --- |
| `find(int $id)` | The model, or `null` |
| `create(array $values)` | The created model, with its new `id` |
| `delete(int $id)` | `true` if the row existed |
| `paginate(Page $page)` | A `Paginated` list of models |

This repository stores rows in a JSON file named after the model, in plural: `User` →
`storage/data/users.json`. It needs no database, which makes it ideal to prototype. Move to SQL with
the [Database](./database) module when the data grows: the controllers keep the same calls.
