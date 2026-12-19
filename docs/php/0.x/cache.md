# Cache

`Orbel\Cache\Cache` implements PSR-16. It stores one file per key in `storage/cache`, shared by every
worker. Ask for `Cache` (or `Psr\SimpleCache\CacheInterface`) in a constructor.

```php
final readonly class StatsService
{
    public function __construct(
        private Cache $cache,
        private Database $db,
    ) {}

    public function totals(): array
    {
        return $this->cache->remember(
            'stats.totals',
            300,
            fn () => $this->db->select('SELECT ...'),
        );
    }
}
```

`remember($key, $ttl, $compute)` returns the cached value, or computes it once and keeps it for `$ttl`
seconds. The PSR-16 methods are all there: `get`, `set`, `has`, `delete`, `clear` and their
`*Multiple` versions.

A key is any non-empty string without `{}()/\@:`. Empty the cache with:

```bash
orbel cache:clear
```

Sessions and rate limiting are stored in the cache too.
