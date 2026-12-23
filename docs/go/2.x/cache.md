# Cache

## Introduction

Some work is too slow to repeat on every request, such as a report computed from many rows. The cache keeps its result
for a while, so the next requests read it at once. The package `github.com/orbelhq/go-framework/v2/cache` stores one
file per key in `storage/cache`, shared by every process of the machine. Orbel also keeps the [sessions](./sessions) in
it.

## Cache usage

### Obtaining the cache

`app.Cache()` gives the cache of the API. Hand it to the service that needs it, in its constructor:

```go
handler := NewHandler(NewService(app.Cache(), app.Config().Logger, orders))
```

### Retrieve and store

`cache.Remember` gives the cached value of a key. When there is none, it computes the value, and keeps it for the time
of the entry:

```go
// PerUser is what each user spent, computed every five minutes at most.
func (s *Service) PerUser(ctx context.Context) ([]orders.Total, error) {
	entry := cache.Entry{Key: "stats.orders", TTL: 5 * time.Minute}

	return cache.Remember(ctx, s.cache, entry, func(ctx context.Context) ([]orders.Total, error) {
		s.log.InfoContext(ctx, "stats computed", slog.Int("least", 100))

		return s.orders.TotalsPerUser(ctx, 100)
	})
}
```

Here `TotalsPerUser` is a method of the orders that runs a query, see [Running SQL
queries](./database#running-sql-queries). The value is kept as JSON and has the type that the function gives, so use
another key when that type changes. Two requests that find no value at the same moment both compute it.

The cache has a method for each other need:

| Method | What it does |
| --- | --- |
| `Get(ctx, key, &value)` | Reads a value, and tells whether there was one |
| `Set(ctx, key, value, ttl)` | Keeps a value for a time, or for good when it is `0` |
| `Delete(ctx, key)` | Removes a value |
| `Take(ctx, key)` | Removes a value, and tells whether it was there |

### Values used once

Of the calls of `Take` made at once, one alone gets `true`, so use it for a value that serves once, such as a code sent
by email, kept under the email and the code:

```go
isRight, err := s.cache.Take(ctx, "codes."+email+"."+code)
```

## Caching in the client

The cache above saves the work of your server. To save the request itself, let the client keep the answer of a `GET`,
with the `Cache` method of its route:

```go
orbel.Get("/countries", handler.List).Summary("List the countries").Cache(time.Hour),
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

Here `orbel` is the second program of the project, built with `go build -o orbel ./cmd/orbel`. The command also deletes
the expired [idempotency keys](./idempotency).
