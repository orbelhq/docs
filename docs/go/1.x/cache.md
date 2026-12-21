# Cache

`app.Cache()` keeps values for a while, one JSON file per key in `storage/cache`, shared by every process of the
API. Give it to the `Service` that needs it.

```go
stats, err := cache.Remember(ctx, s.cache, "stats", time.Hour, s.countUsers)
```

`cache.Remember` returns the cached value of the key, or computes it, stores it for the duration and returns it.

| Method | Does |
| --- | --- |
| `Set(ctx, key, value, ttl)` | Stores a value |
| `Get(ctx, key, &target)` | Reads a value into `target`; `false` when it is missing or expired |
| `Delete(ctx, key)` | Removes a key |
| `Prune(ctx)` | Removes the expired keys |
| `Clear(ctx)` | Removes every key |

```bash
orbel cache clear
```

empties it. `CACHE_PATH` changes the folder. Sessions are kept in the same cache unless
`Config.SessionStore` says otherwise.
