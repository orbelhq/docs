# Models and repositories

## Introduction

Orbel keeps data and storage apart. A model is a plain class that holds the fields of a record. A repository reads
and writes those models, in a JSON file or in a SQL table. The repository stays inside its module: the service of the
module calls it, so the storage can change without touching the controllers or the other modules.

## Defining models

A model is a `final readonly` class marked `#[Model]`. Its fields are typed public properties, and it has no
constructor. It knows nothing about storage or JSON:

```php
namespace App\Users\Domain;

use Orbel\Data\Model;

#[Model]
final readonly class User
{
    public int $id;

    public string $email;

    public ?string $site;
}
```

Orbel fills the properties from a row, by name. A field that allows `null`, such as `$site`, may be missing from
the row and is then `null`. Any other missing field is an error, and a model has no default values.

### Building models

To build a model from an array of fields, in a test or from a row of the [database](./database), call
`Model::make`:

```php
$user = Model::make(User::class, ['id' => 1, 'email' => 'ada@example.com', 'site' => null]);
```

> [!NOTE]
> PHPStan does not know by itself that the properties of a model are filled. The Orbel extension,
> `vendor/orbel/framework/extension.neon`, tells it so. `orbel check` requires that file in
> `phpstan.neon.dist`, and a new project already includes it.

## Defining repositories

A repository extends `Orbel\Data\Repository` and names its model. It lives in the `Infrastructure` layer of its
module, its model in `Domain`, and the container injects it into the service of the module, in `Application`:

```php
namespace App\Users\Infrastructure;

use App\Users\Domain\User;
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

There is no relation to declare. A post belongs to a user through its `user_id`. Inside the `Posts` module, read
the posts with their repository; for the other side, go through the façade of the `Users` module:

```php
// GET /v1/users/{user_id}/posts: the posts of a user
$posts = $this->repository->paginate($page, ['user_id' => $user_id]);

// The author of one post
$author = $this->users->find($post->user_id);
```

The `Posts` module may use `Users` only when the map of modules allows it, see
[Directory structure](./structure#modules).

### Avoiding one read per row

To show the authors of a whole page of posts, read them all at once with `findMany`, instead of one read per
post. The method belongs to the repository, so give the service of `Users` a method that calls
it, and its façade one that calls the service:

```php
$ids = array_map(fn(Post $post): int => $post->user_id, $posts->records);
$authors = $this->users->findMany($ids);   // $authors[$post->user_id]
```

## Storage

By default, a repository stores its rows in a JSON file named after the plural of the model: `User` is stored in
`storage/data/users.json`. It needs no database: enough to start and to run the tests.

The JSON files are made for small tables on a single server. Before you put the API online, create the tables with
[migrations](./database) and set `STORAGE_DRIVER=database` in `.env`: the rows then go to the table of the same name.
The rows of the JSON files are not copied. The service and the controllers keep the same calls.
