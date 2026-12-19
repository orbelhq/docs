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
| `get(int $id)` | The model; `404` when it does not exist |
| `find(int $id)` | The model, or `null` |
| `first(array $where)` | The first model with these values, or `null`: `first(['email' => $email])` |
| `findMany(array $ids)` | The models of these ids, keyed by id, in one read |
| `create(array $values)` | The created model, with its new `id` |
| `update(int $id, array $values)` | The changed model; `404` when it does not exist |
| `delete(int $id)` | Nothing; `404` when it does not exist |
| `paginate(Page $page, $query)` | A `Paginated` list of models, filtered and sorted by the query (see [Filter and sort](./responses#filter-and-sort)) |

The `404` reads `User 7 does not exist.`: a controller has no check to write.

## Related models

There is no relation to declare. A post belongs to a user through its `user_id`; read the other
side with the repository of that model:

```php
// GET /v1/users/{user_id}/posts: the posts of a user
$posts = $this->posts->paginate($page, ['user_id' => $user_id]);

// The author of one post
$author = $this->users->get($post->user_id);

// The authors of a whole page, in one read instead of one per post
$ids = array_map(fn(Post $post): int => $post->user_id, $posts->items);
$authors = $this->users->findMany($ids);   // $authors[$post->user_id]
```

## Storage

This repository stores rows in a JSON file named after the model, in plural: `User` →
`storage/data/users.json`. It needs no database, which makes it ideal to prototype. Move to SQL with
the [Database](./database) module when the data grows: the controllers keep the same calls.
