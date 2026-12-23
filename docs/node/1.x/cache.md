# Cache

## Introduction

Some work is too slow to repeat on every request, such as a report computed from many rows. The cache keeps its result
for a while, so the next requests read it at once. It stores one file per key in `storage/cache`, shared by every
process of the machine. Orbel also keeps the [sessions](./sessions) in
it.

## Cache usage

### Obtaining the cache

`app.cache` is the cache of the API. Hand it to the controller that needs it, in its constructor:

```ts
const { cache, config, storage } = app;
const orders = new OrderService(storage, new ProductService(storage));
const stats = new StatsController({ orders, cache, logger: config.logger });
```

### Retrieve and store

`cache.remember` gives the cached value of a key. When there is none, it computes the value, and keeps it for a number
of seconds:

```ts
/** What each user spent, computed every five minutes at most. */
readonly show = (): Promise<readonly Total[]> => {
  const { cache, logger, orders } = this.#sources;

  return cache.remember('stats.orders', 300, () => {
    logger.info('stats computed', { least: 100 });

    return orders.totalsPerUser(100);
  });
};
```

Here `totalsPerUser` is a method of the orders that runs a query, see [Running SQL
queries](./database#running-sql-queries). The value is kept as JSON, so a `Date` comes back as a text, and it has the
type that the function gives, so use another key when that type changes. The requests of a process that find no value at
the same moment share one computation. A function that throws keeps nothing.

The cache has a method for each other need:

| Method | What it does |
| --- | --- |
| `get(key)` | Reads a value, `undefined` when there is none |
| `set(key, value, seconds)` | Keeps a value for a time, or for good without `seconds` |
| `delete(key)` | Removes a value, and tells whether it was there |

### Values used once

Of the calls of `delete` made at once for the same key, one alone gets `true`, so use it for a value that serves once,
such as a code sent by email, kept under the email and the code:

```ts
const isRight = await cache.delete(`codes.${email}.${code}`);
```

## Caching in the client

The cache above saves the work of your server. To save the request itself, let the client keep the answer of a `GET`,
with the `cache` method of its route, which takes seconds:

```ts
route
  .get('/countries')
  .summary('List the countries')
  .returns(z.array(CountryResponse).readonly())
  .cache(3600)
  .handle(countries.list),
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
0 * * * * cd /srv/my-api && npx orbel cache prune
```

The command also deletes the expired [idempotency keys](./idempotency).
