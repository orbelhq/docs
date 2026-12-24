# Logging

## Introduction

Logs tell you what your API is doing, and why a request failed. Each record is one line of JSON on the standard
error, where `orbel serve` and `docker compose logs` show it. Orbel already logs the
errors you need to know about.

## Writing log messages

`app.config.logger` is the logger of the API. Write a record with a message and its fields:

```kotlin
app.config.logger.info("stats computed", "least" to 100)
```

The message above is written as:

```json
{"time":"2026-12-24T01:12:00.697Z","level":"info","message":"stats computed","request_id":"0b6d3a52-9c1f-4e0e-8b0a-6a7f3f0c2d11","least":100}
```

A line written while a request is answered carries its `request_id` by itself, wherever your code writes it. The levels
are `debug`, `info`, `warn` and `error`, a method each.

### Logging an error

Let the errors that you cannot handle go through, or wrap them with what failed: Orbel logs them once, with their
request, and answers `500`:

```kotlin
throw IllegalStateException("The totals cannot be read.", error)
```

## Finding a bug

Every line of a request holds its `request_id`, and the response carries the same id in `X-Request-Id`. Copy it from the
response, or ask your user for it, then search the log:

```bash
docker compose logs api | grep 0b6d3a52-9c1f-4e0e-8b0a-6a7f3f0c2d11
```

You read what the request did, up to the error and its causes.

When the request carries a valid `traceparent` header (W3C Trace Context), its lines hold the `trace_id` too, so you
find them with those of your other services.

## Log levels

The `LOG_LEVEL` key of `.env` sets the lowest level written: `debug` in the `.env` of a new project, and `info` without
the key:

```ini
LOG_LEVEL=warn
```

The line that each request writes has a level of its own, `ACCESS_LOG_LEVEL`, `debug` without the key. Set it to `info`
to keep one line per request on a server.

## What Orbel logs for you

| When | Record |
| --- | --- |
| An exception that is no answer to the client: a `500`, or the `503` of a database that does not answer | `"level":"error","message":"internal error"`, with the `error` and its stack, the method, the path and the `request_id` |
| Each request, at the [`ACCESS_LOG_LEVEL`](#log-levels) | `"level":"debug","message":"request","method":"GET","path":"/v1/users","status":200,"milliseconds":4` |
| The API starts | `"level":"info","message":"serving","url":"http://127.0.0.1:8000"` |
| The API starts to stop | `"level":"info","message":"shutting down"` |

A `404`, a `422` or any other `HttpProblem`, whatever its status, is an answer to the client, so it is not logged.

## Keeping the log safe

Orbel leaves the headers and the body out of the log, and JSON escapes the line breaks and
control characters of a value, so that a client cannot forge a record. Give what a client sent as a field,
`"name" to name`, never inside the message.

> [!WARNING]
> The line of a request and the one of an internal error leave the query string out, but `request cancelled`, `no answer`
> and `response cut after WRITE_TIMEOUT` hold it. Never put a secret in a query string or in a path.

The rest is up to you: never log a password, a token or a whole input, and never put a secret in the message of an
error.

## Using another logger

A logger is one function, which receives the level, the message and the fields. Give yours to the configuration, in
`Main.kt`:

```kotlin
val logger = Logger { level, message, fields -> myLibrary.write(level.name, message, fields) }

suspend fun main(arguments: Array<String>): Unit =
    exitProcess(orbel(arguments) { config -> api(config.copy(logger = logger)) })
```

It receives every record and decides itself what it keeps, so `LOG_LEVEL` no longer applies. Its fields are those of the
call alone: to have the `request_id` too, read `LogContext.current()`, of `com.orbelhq.orbel.log`.
