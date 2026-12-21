# Logging

## Introduction

Logs tell you what your API is doing, and why a request failed. Orbel writes one readable line per message on the
standard error, where `orbel serve` and `orbel logs -f api` show it. The logger is a standard PSR-3
`LoggerInterface`, and Orbel already logs the errors you need to know about.

## Writing log messages

Ask for `Psr\Log\LoggerInterface` in a controller method and write a line. The method receives it like `Input`,
with no constructor to write:

```php
public function store(Input $input, LoggerInterface $log): UserResource
{
    $user = $this->users->create($input);
    $log->info('User {id} created', ['id' => $user->id]);

    return UserResource::make($user);
}
```

A route closure receives it the same way. A service that logs, such as a repository, asks for it in its
constructor. The message above is written as:

```text
2026-12-19 21:00:01 INFO User 3 created
```

The `{id}` placeholder takes the context value of that name, and the other values follow as JSON. The levels are
`debug`, `info`, `notice`, `warning`, `error`, `critical`, `alert` and `emergency`.

## Log levels

The `LOG_LEVEL` key of `.env` sets the lowest level written, `debug` by default:

```dotenv
LOG_LEVEL=warning
```

## What Orbel logs for you

| When | Line |
| --- | --- |
| An unexpected error, the cause of a `500` | `ERROR RuntimeException: Disk is full {"at":"src/Users/Application/UserRepository.php:12"}` |
| Each request, with debug on | `INFO GET /v1/users 200 3.1 ms 9f2c1ab3e4d5f607` |

A `404`, a `422` or any other `HttpException` is an answer to the client, not an error of the API, so it is not
logged. The request line leaves out the query string, which may hold secrets, and carries the `X-Request-Id` of
the response, so you can find the line of a request a client reports.
