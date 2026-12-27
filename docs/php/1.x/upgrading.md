# Upgrade guide

## Introduction

This page says what to change in your project when you move it to a newer version, the newest first. A version that is
not listed needs nothing but the update of its package. To know what a patch, a minor or a major version may change, see
[Releases](./releases#versioning-scheme).

To move a 1.x project to 2.x, follow [the upgrade guide of 2.x](/php/2.x/upgrading#from-1-x-to-2-0). To reach 3.x, go
through 2.x first, or start [a 3.x project](/php/3.x/upgrading#from-2-x-to-3-0) and move your domains into it.

## Updating a project

Work on a branch, and update the packages together:

```bash
composer require orbel/framework:^1.0 --with-all-dependencies
composer require --dev orbel/capsule:^1.0
```

Read the sections of this page between your version and the new one, the oldest first, then run the checks:

```bash
orbel check
```

Every change of every release, new features included, is in the
[changelog](https://github.com/orbelhq/php-framework/blob/1.x/CHANGELOG.md).

## From 1.2 to 1.3

The API runs as before. `orbel check` now fails on what turns a check off:

1. Include the rules of Orbel and the strict rules of PHPStan, at the level `max`, on every folder of code:

   ```yaml
   includes:
       - vendor/phpstan/phpstan-strict-rules/rules.neon
       - vendor/orbel/framework/extension.neon

   parameters:
       level: max
       paths: [src, tests]   # with every other folder of PHP code, such as config and routes
   ```

2. Remove `ignoreErrors`, `excludePaths` and the baseline, and fix what they hid. List in `parameters.orbel.modules` the
   modules of your code, each with those it may use.
3. Run `vendor/bin/phpstan analyse`. Bring each function that it reports to the limits, or list it under
   `parameters.orbel.legacy`, as `Class::method`, until you refactor it.
4. Replace each skipped or incomplete test by a test that runs, and each `@phpstan-ignore` by a fix.

## From 1.1 to 1.2

1.2 needs PHP 8.4 or later, with the `zlib` extension.

### The names of the tables

The plural of a model follows English. A model whose plural changed reads another table:

| Model ends with | Table in 1.1 | Table in 1.2 |
| --- | --- | --- |
| A consonant and `y`, such as `Category` | `categorys` | `categories` |
| `s`, `x`, `z`, `ch` or `sh`, such as `Box` | `boxs` | `boxes` |
| Two words or more, such as `OrderItem` | `orderitems` | `order_items` |

Rename the file in `storage/data`, or the SQL table in a migration:

```sql
ALTER TABLE categorys RENAME TO categories;
```

### Files that return a function

Each file of routes, of configuration and of seeds returns a function, which receives what it works on:

```php
// routes/v1.php
return static function (Router $router): void {
    $router->get('/users', [UserController::class, 'index']);
};

// config/app.php
return static fn(Env $env): array => ['name' => $env->get('APP_NAME', 'Orbel API')];

// database/seeds/users.php
return static function (Seeder $seed): void {
    $seed->table('users', 10, static fn(Fake $fake): array => ['name' => $fake->name()]);
};
```

A file that returns something else stops the application, with the shape to write.

### Properties in place of getters

| In 1.1 | In 1.2 |
| --- | --- |
| `$app->container()`, `$app->router()`, `$app->versions()` | `$app->container`, `$app->router`, `$app->versions` |
| `$error->status()`, `$error->headers()`, `$error->errors()` | `$error->status`, `$error->headers`, `$error->errors` |
| `$seed->counts()` | `$seed->counts` |
| The getters of `Route` | Its properties, such as `$route->path` |

A repository declares its model as a property, `protected string $model = User::class;`.

### What your clients see

- The session cookie is `__Host-orbel_session`: a browser signs in again once.
- A body whose `Content-Type` is not JSON answers `415`, even an empty one.
- In debug, open the API on `localhost`: another `Host` answers `421`.

### The cache

The cache no longer prunes itself on a write. The FrankenPHP worker, the default, does it every 15 minutes. Under
another server, run it from cron:

```bash
*/15 * * * * cd /path/to/app && php orbel cache:prune
```

`Cache::remember()` returns `mixed`: check the type of the value before you use it. A cache that cannot be read throws
an `Orbel\Cache\CacheException`.

If you write your own middleware, table or counter, read the
[full list](https://github.com/orbelhq/php-framework/blob/1.x/UPGRADE.md#from-11-to-12) too.

## From 0.7 to 1.0

Nothing to change: 1.0 is 0.7 made stable. For an older version, see the
[notes of 0.x](https://github.com/orbelhq/php-framework/blob/1.x/UPGRADE.md#from-06-to-07).
