# Logging

## Introduction

Logs tell you what your API is doing, and why a request failed. Each record is one line of JSON on the standard
error, where `orbel serve` and `orbel logs` show it. Orbel already logs the
errors you need to know about.

## Writing log messages

`app.config.logger` is the logger of the API. Give it to the controller that logs, in its constructor:

```ts
const stats = new StatsController({ orders, cache: app.cache, logger: app.config.logger });
```

Then write a record with a message and its fields. The `id` that a handler receives is the one of the request:

```ts
readonly show = async ({ id }: Context): Promise<readonly Total[]> => {
  const totals = await this.#sources.orders.totalsPerUser(100);

  this.#sources.logger.info('stats computed', { least: 100, request_id: id });

  return totals;
};
```

The message above is written as:

```json
{"time":"2026-12-23T11:36:00.697Z","level":"info","message":"stats computed","least":100,"request_id":"0b6d3a52-9c1f-4e0e-8b0a-6a7f3f0c2d11"}
```

The levels are `debug`, `info`, `warn` and `error`, a method each.

### Logging an error

Let the errors that you cannot handle go through, or wrap them with what failed: Orbel logs them once, with their
request, and answers `500`:

```ts
throw new Error('The totals cannot be read.', { cause: error });
```

## Finding a bug

The lines that Orbel writes for a request hold its `request_id`, and the response carries the same id in
`X-Request-Id`. Copy it from the response, or ask your user for it, then search the log:

```bash
docker compose logs api | grep 0b6d3a52-9c1f-4e0e-8b0a-6a7f3f0c2d11
```

You read what the request did, up to the error and its causes, and your own lines when you give them the `request_id`.

When the request carries a valid `traceparent` header (W3C Trace Context), its lines hold the `trace_id` too, so you
find them with those of your other services.

## Log levels

The `LOG_LEVEL` key of `.env` sets the lowest level written: `debug` in the `.env` of a new project, and `info` without
the key:

```ini
LOG_LEVEL=warn
```

The line that each request writes has a level of its own, `ACCESS_LOG_LEVEL`, `debug` without the key. Set it to `info`
to keep one line per request in production.

## What Orbel logs for you

| When | Record |
| --- | --- |
| An error of `500` | `"level":"error","message":"internal error"`, with the `error`, its `stack`, the method, the path and the `request_id` |
| A service that does not answer, such as the database | `"level":"error","message":"outage"`, with the same fields, and `"database":"primary"` or `"replica"` when the error comes from a database |
| Each request, at the [`ACCESS_LOG_LEVEL`](#log-levels) | `"level":"debug","message":"request","method":"GET","path":"/v1/users","status":200,"milliseconds":4` |
| The API starts | `"level":"info","message":"serving","url":"http://127.0.0.1:8000"` |
| The API starts to stop | `"level":"info","message":"shutting down"` |

A `404`, a `422` or any other error below `500` is an answer to the client, not an error of the API, so it is not
logged. A client that leaves before its answer is not an error either: the access log shows its request with the status
`499`.

## Keeping the log safe

Orbel leaves the query string, the headers and the body out of the log, and JSON escapes the line breaks and
control characters of a value, so that a client cannot forge a record. Give what a client sent as a field, `{ name }`,
never inside the message.

The rest is up to you: never log a password, a token or a whole input, and never put a secret in the message of an
error or in a path.

## Using another logger

Orbel takes any logger with the methods `debug`, `info`, `warn` and `error`, which receive the message, then the
fields. `console` is one. For a logger that takes the fields first, such as [pino](https://getpino.io), write a small
object. Give it to the settings in `src/main.ts`:

```ts
import { loadConfig, type Logger, run } from '@orbel/framework';
import { pino } from 'pino';

import { api } from '../bootstrap/routes.ts';

const log = pino();

const logger: Logger = {
  debug: (message, fields) => {
    log.debug(fields, message);
  },
  info: (message, fields) => {
    log.info(fields, message);
  },
  warn: (message, fields) => {
    log.warn(fields, message);
  },
  error: (message, fields) => {
    log.error(fields, message);
  },
};

await run(api({ ...loadConfig(), logger }));
```

This logger has a level of its own, so `LOG_LEVEL` no longer applies. The `orbel` commands, such as `orbel serve`, build
the application from `.env` alone, so they keep the logger of Orbel: start the API with `npm start` to see yours.
