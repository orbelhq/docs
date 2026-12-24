# Cache

## Introduction

Some work is too slow to repeat on every request, such as a report computed from many rows. The cache keeps its
result for a while, so the next requests read it at once. `Orbel\Cache\Cache` implements PSR-16 and stores one file
per key in `storage/cache`, shared by every worker. Orbel also keeps the [sessions](./sessions) and the
[rate limiting](./rate-limiting) counters in it.

## Cache usage

### Obtaining the cache

Ask for `Cache` in the constructor of a service:

```php
use Orbel\Cache\Cache;

final readonly class StatsService
{
    public function __construct(private Cache $cache, private OrderTotals $orders) {}
}
```

A class that must also work with another store asks for `Psr\SimpleCache\CacheInterface` instead.

### Retrieve and store

The `remember` method returns the cached value of a key. When there is none, it computes the value once, and keeps
it for the given number of seconds:

```php
/**
 * @return list<array<string, mixed>>
 */
public function perUser(): array
{
    return $this->cache->remember('stats.orders', 300, fn(): array => $this->orders->perUser(100));
}
```

Here `OrderTotals` is a class of the domain that runs the query, see
[Running SQL queries](./database#running-sql-queries). The value has the type that the closure gives, so use another key
when that type changes.

Every PSR-16 method is available too: `get`, `set`, `has`, `delete`, `clear` and their `Multiple` versions. A key is any
non-empty string without the characters `{}()/\@:`.

### Counters

The `increment` method adds one to a counter shared by every worker, under a lock, and keeps it for the given
number of seconds. It returns the new count:

```php
$calls = $this->cache->increment('reports.calls', 60);
```

### Values used once

The `take` method deletes an entry and tells whether it was there. Of the calls made at once, one alone gets `true`, so
use it for a value that serves once, such as a code sent by email:

```php
$isRight = $this->cache->take('codes.' . $code);
```

## Clearing the cache

To empty the whole cache, run:

```bash
orbel cache clear
```

> [!WARNING]
> The sessions live in the cache: clearing it signs every user out.

## Deleting the expired entries

A FrankenPHP worker deletes the expired entries by itself, once every 5 minutes. Under PHP-FPM, nothing does it for you:
run `cache prune` from cron, at the same pace:

```bash
*/5 * * * * cd /srv/my-api && php orbel cache prune
```

The worker and the command also delete what has expired in the database: the [idempotency keys](./idempotency), the
[sessions](./sessions#several-servers) and the [counts of the limits](./rate-limiting#several-servers).

A worker prunes for one second at a time and serves requests in between, so a large cache never holds it.
