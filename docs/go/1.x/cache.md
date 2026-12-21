# Cache

## Introduction

Some work is too slow to repeat on every request, such as a count over a whole table. The cache keeps its result
for a while, so the next requests read it at once. `app.Cache()` stores one JSON file per key in `storage/cache`,
shared by every process of the API. The `CACHE_PATH` variable changes the folder.

## Cache usage

### Obtaining the cache

Give `app.Cache()` to the `Service` that needs it, in its constructor, like any other dependency.

### Retrieve and store

`cache.Remember` returns the cached value of a key. When there is none, it computes the value, stores it for the
given duration and returns it:

```go
stats, err := cache.Remember(ctx, s.cache, "stats", time.Hour, s.countUsers)
```

The cache also offers lower-level methods:

| Method | What it does |
| --- | --- |
| `Set(ctx, key, value, ttl)` | Stores a value |
| `Get(ctx, key, &target)` | Reads a value into `target`; `false` when it is missing or expired |
| `Delete(ctx, key)` | Removes a key |
| `Prune(ctx)` | Removes the expired keys |
| `Clear(ctx)` | Removes every key |

## Clearing the cache

The running API removes the expired entries by itself, once an hour.

To empty the whole cache, run:

```bash
orbel cache clear
```

[Sessions](./sessions) are kept in the same cache, unless `Config.SessionStore` says otherwise.
