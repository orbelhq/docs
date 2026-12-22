# Models and repositories

## Introduction

Orbel keeps data and storage apart. A model is a plain class that holds the fields of a record. A repository reads
and writes those models, in a JSON file or in a SQL table. Your controllers only talk to the repository, so the
storage can change without touching them.

## Defining models

A model is a `final readonly` class with promoted public properties. It knows nothing about storage or JSON:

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

## Defining repositories

A repository extends `Orbel\Data\Repository` and names its model. The container injects it wherever it is asked
for:

```php
namespace App\Users;

use Orbel\Data\Repository;

/** @extends Repository<User> */
final class UserRepository extends Repository
{
    protected string $model = User::class;
}
```

## Retrieving and writing models

Every repository offers the same methods:

| Method | Returns |
| --- | --- |
| `get(int $id)` | The model; `404` when it does not exist |
| `find(int $id)` | The model, or `null` |
| `first(array $where)` | The first model with these values, or `null`: `first(['email' => $email])` |
| `findMany(array $ids)` | The models of these ids, keyed by id, in one read |
| `create(array $values)` | The created model, with its new `id` |
| `update(int $id, array $values)` | The changed model; `404` when it does not exist |
| `delete(int $id)` | Nothing; `404` when it does not exist |
| `paginate(Page $page, $query)` | A `Paginated` list of models, filtered and sorted by the query, see [Filtering and sorting](./responses#filtering-and-sorting) |

The `404` reads `User 7 does not exist.`, so a controller has no check to write.

## Related models

There is no relation to declare. A post belongs to a user through its `user_id`, and you read the other side with
the repository of that model:

```php
// GET /v1/users/{user_id}/posts: the posts of a user
$posts = $this->posts->paginate($page, ['user_id' => $user_id]);

// The author of one post
$author = $this->users->get($post->user_id);
```

### Avoiding one read per row

To show the authors of a whole page of posts, read them all at once with `findMany`, instead of one read per post:

```php
$ids = array_map(fn(Post $post): int => $post->user_id, $posts->items);
$authors = $this->users->findMany($ids);   // $authors[$post->user_id]
```

## Storage

By default, a repository stores its rows in a JSON file named after the plural of the model: `User` is stored in
`storage/data/users.json`. It needs no database, which is enough to start.

Before you put the API online, set `STORAGE_DRIVER=database` in `.env`: the rows then go to the table of the same name, in
the [database](./database). The controllers keep the same calls.
