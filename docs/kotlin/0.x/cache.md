# Cache

## Introduction

Some work is too slow to repeat on every request, such as a report computed from many rows. The cache keeps its result
for a while, so the next requests read it at once. It stores one file per key in `storage/cache`, shared by every
process of the machine. Orbel also keeps the [sessions](./sessions) in
it.

## Cache usage

### Retrieve and store

`app.cache` is the cache of the API. Its method `remember` gives the cached value of a key. When there is none, it
computes the value, and keeps it for a time:

```kotlin
/** What the users spend. */
class StatsService(
    private val app: OrbelApp,
    private val purchases: PurchaseService,
) {
    /** What each user spent, computed every five minutes at most. */
    suspend fun perUser(): List<Total> =
        app.cache.remember("stats.purchases", 5.minutes) {
            app.config.logger.info("stats computed", "least" to 100)
            purchases.totalsPerUser(100.0)
        }
}
```

Here `totalsPerUser` is a method of the purchases that runs a query, see [Running SQL
queries](./database#running-sql-queries). The value is kept as JSON, so its type is a `@Serializable` class, a list of
them or a simple value. When you change that class, an older value that no longer fits counts as missing.

The requests of a process that find no value at the same moment share one computation. A block that throws keeps
nothing.

The cache has a method for each other need:

| Method | What it does |
| --- | --- |
| `get<Total>(key)` | Reads a value, `null` when there is none |
| `set(key, value, 5.minutes)` | Keeps a value for a time |
| `delete(key)` | Removes a value, and tells whether its file was there, even when its time was over |

### Values used once

Of the calls of `delete` made at once for the same key, one alone gets `true`, so use it for a value that serves once,
such as a code sent by email. Keep it under the email and the code:

```kotlin
app.cache.set("codes.$email.$code", true, 5.minutes)
```

To check a code, read it first, then delete it:

```kotlin
val key = "codes.$email.$code"
val isRight = app.cache.get<Boolean>(key) != null && app.cache.delete(key)
```

> [!WARNING]
> `delete` alone would accept a code whose time is over, until the server removes its file. `get` checks the time.

## Caching in the client

The cache above saves the work of your server. To save the request itself, let the client keep the answer of a `GET`,
with `cache` in the block of its route:

```kotlin
get("/countries") {
    summary = "List the countries"
    cache(1.hours)
    handle(countries::list)
}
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
`cache prune` from cron, with the program that you [built for the server](./docker#running-without-docker):

```bash
0 * * * * cd /srv/my-api && build/install/orbel/bin/orbel cache prune
```

The command also deletes the expired [idempotency keys](./idempotency).
