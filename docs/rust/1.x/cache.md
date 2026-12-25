# Cache

## Introduction

Some work is too slow to repeat on every request, such as a report computed from many rows. The cache keeps its result
for a while, so the next requests read it at once. It stores one file per key in `storage/cache`, shared by every
process of the machine. Orbel also keeps the [sessions](./sessions) in
it.

## Cache usage

### Obtaining the cache

`app.cache()` gives the cache of the API. Hand it to the service that needs it, in its constructor:

```rust
.with_state(StatsService::new(app.storage(), app.cache()))
```

### Retrieve and store

`remember` gives the cached value of a key. When there is none, it computes the value, and keeps it for a time:

```rust
/// Computes the statistics, and keeps them five minutes.
#[derive(Debug, Clone)]
pub(crate) struct StatsService {
    cache: Cache,
    orders: OrderService,
}

impl StatsService {
    pub(crate) fn new(storage: &Storage, cache: Cache) -> Self {
        Self { cache, orders: OrderService::new(storage) }
    }

    /// What each user spent.
    pub(crate) async fn totals(&self) -> Result<Vec<Total>, StoreError> {
        let lifetime = Duration::from_mins(5);

        self.cache.remember("stats.orders", lifetime, async || self.orders.totals_per_user(100.0).await).await
    }
}
```

Here `totals_per_user` is a method of the orders that runs a query, see [Running SQL
queries](./database#running-sql-queries). The value is kept as JSON, so its type derives `Serialize` and `Deserialize`.
Use another key when that type changes. Two requests that find no value at the same moment both compute it, and an error
is not kept.

The cache has a method for each other need:

| Method | What it does |
| --- | --- |
| `get::<T>(key)` | Reads a value, `None` when there is none |
| `set(key, &value, lifetime)` | Keeps a value for a time, or for good with `None` |
| `delete(key)` | Removes a value |

> [!TIP]
> A value may leave the cache at any time, so keep nothing there that you cannot compute again.

## Caching in the client

The cache above saves the work of your server. To save the request itself, let the client keep the answer of a `GET`,
with the `cache` method of its route:

```rust
get("/countries", handlers::list).summary("List the countries").cache(Duration::from_hours(1)),
```

The answer then says `Cache-Control: max-age=3600`. Without it, a client keeps the answer too, but asks each time
whether its [`ETag`](./http#what-every-response-gets) is still the same.

## Clearing the cache

To empty the whole cache, run:

```bash
orbel cache clear
```

> [!WARNING]
> The sessions live in the cache, unless you gave them [another store](./sessions#several-servers): clearing it signs
> every user out.

## Deleting the expired entries

A running API deletes the expired entries by itself, every hour. For an API that never stays up that long, run
`cache prune` from cron:

```bash
0 * * * * cd /srv/my-api && ./orbel cache prune
```

Here `orbel` is the second program of the project, which `cargo build --release` writes in `target/release`. The command
also deletes the expired [idempotency keys](./idempotency), and the expired [sessions](./sessions#several-servers) kept in
the database.
