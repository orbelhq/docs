# Cache

## Introduction

Some work is too slow to repeat on every request, such as a report computed from many rows. The cache keeps its
result for a while, so the next requests read it at once. `Orbel\Cache\Cache` implements PSR-16 and stores one file
per key in `storage/cache`, shared by every worker. Orbel also keeps the [sessions](./sessions) and the
[rate limiting](./rate-limiting) counters in it.

## Cache usage

### Obtaining the cache

Ask for `Cache`, or for `Psr\SimpleCache\CacheInterface`, in a constructor:

```php
final readonly class StatsService
{
    public function __construct(
        private Cache $cache,
        private OrderTotals $orders,
    ) {}
}
```

### Retrieve and store

The `remember` method returns the cached value of a key. When there is none, it computes the value once, and keeps
it for the given number of seconds:

```php
public function totals(): mixed
{
    return $this->cache->remember(
        'stats.totals',
        300,
        fn () => $this->orders->perMonth(),
    );
}
```

Here `OrderTotals` is a class of the `Infrastructure` layer that runs the query, see
[Running SQL queries](./database#running-sql-queries).

`remember` returns `mixed`, like `get`: a value read back from a file is not proved to be of the type the closure
returns. Every PSR-16 method is available too: `get`, `set`, `has`, `delete`, `clear` and their `Multiple`
versions.

A key is any non-empty string without the characters `{}()/\@:`.

### Counters

The `increment` method adds one to a counter shared by every worker, under a lock, and keeps it for the given
number of seconds. It returns the new count:

```php
$calls = $this->cache->increment('reports.calls', 60);
```

## Clearing the cache

To empty the whole cache, run:

```bash
orbel cache:clear
```

A FrankenPHP worker deletes the expired entries by itself, once every 15 minutes. Under another server, run
`orbel cache:prune` from cron instead.
