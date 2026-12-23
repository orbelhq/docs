# Logging

## Introduction

Logs tell you what your API is doing, and why a request failed. Orbel logs with [tracing](https://docs.rs/tracing): each
record is one line of text on the standard output, where `orbel serve` and `orbel logs` show it. Orbel already logs the
errors you need to know about.

## Writing log messages

Add the crate once, with `cargo add tracing`. Its macros write a record from anywhere in your code:

```rust
tracing::info!(least = 100, "stats computed");
```

During a request, the message above is written as:

```text
2026-12-23T11:36:00.697123Z  INFO request{id="0b6d3a52-9c1f-4e0e-8b0a-6a7f3f0c2d11" method=GET path="/v1/admin/stats"}: app::stats::service: stats computed least=100
```

There is no logger to receive in a constructor. The part `request{...}` says which request the line belongs to. The
levels are `trace`, `debug`, `info`, `warn` and `error`, a macro each.

> [!NOTE]
> A task of `tokio::spawn` leaves the request. Add `.in_current_span()`, of the trait `tracing::Instrument`, to its
> future to keep the id on its lines.

### Logging an error

Return the errors that you cannot handle with `?`: Orbel logs them once, with their request and their causes, and
answers `500`.

## Finding a bug

Every line written during a request holds its `id`, and the response carries the same id in
`X-Request-Id`. Copy it from the response, or ask your user for it, then search the log:

```bash
docker compose logs api | grep 0b6d3a52-9c1f-4e0e-8b0a-6a7f3f0c2d11
```

You read all that the request did, your own lines included, up to the error and its causes.

When the request carries a valid `traceparent` header (W3C Trace Context), its lines hold the `trace_id` too, so you
find them with those of your other services.

## Log levels

The `LOG_LEVEL` key of `.env` sets the lowest level written: `debug` in the `.env` of a new project, and `info` without
the key. At `debug`, the log also shows each SQL query:

```ini
LOG_LEVEL=warn
```

The line that each request writes has a level of its own, `ACCESS_LOG_LEVEL`, `debug` without the key. Set it to `info`
to keep one line per request in production.

## What Orbel logs for you

| When | Record |
| --- | --- |
| An error of `500` or more | `ERROR request{...}: Internal Server Error status=500`, with its `detail` and its `cause` |
| Each request, at the [`ACCESS_LOG_LEVEL`](#log-levels) | `DEBUG request{id="..." method=GET path="/v1/users"}: answered status=200 duration=3.1ms` |
| The API starts | `INFO serving address=127.0.0.1:8000` |
| The API starts to stop | `INFO shutting down` |

A `404`, a `422` or any other error below `500` is an answer to the client, not an error of the API, so it is not
logged. A client that leaves before its answer is not an error either: the access log shows its request with the status
`499`.

## Keeping the log safe

Orbel leaves the query string, the headers and the body out of the log, and tracing quotes the line breaks and
control characters of a value, so that a client cannot forge a record. Give what a client sent as a field,
`tracing::info!(name, "renamed")`, never inside the message, nor as a `%` field, which is not quoted.

The rest is up to you: never log a password, a token or a whole input, and never put a secret in the message of an
error or in a path.

> [!TIP]
> A type that holds a secret, such as the params of a sign-in, should not derive `Debug`: no `?` field can then write
> it.
