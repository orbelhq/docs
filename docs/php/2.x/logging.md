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
    $user = $this->service->create($input);
    $log->info('User {id} created', ['id' => $user->id]);

    return UserResource::make($user);
}
```

A route closure receives it the same way. A service that logs, such as a repository, asks for it in its
constructor. The message above is written as:

```text
2026-12-19 21:00:01 INFO User 3 created {"request_id":"9f2c1ab3e4d5f607"}
```

The `{id}` placeholder takes the context value of that name, and the other values follow as JSON. The levels are
`debug`, `info`, `notice`, `warning`, `error`, `critical`, `alert` and `emergency`.

### Logging an exception

Give the exception itself in the context. The line then holds its class, its message, its place, the errors that caused
it and the last 50 calls that led to it, without their arguments. Give it as a value of its own, not inside an array:

```php
try {
    $this->mail->send($message);
} catch (MailException $error) {
    $this->log->warning('Mail not sent', ['exception' => $error]);
}
```

Let the errors you cannot handle go: Orbel logs them and answers `500`.

## Finding a bug

Every line written during a request ends with its `request_id`, and the response carries the same id in
`X-Request-Id`. Copy it from the response, or ask your user for it, then search the log:

```bash
orbel logs api | grep 9f2c1ab3e4d5f607
```

You read all that the request did, your own lines included, up to the error and its causes.

## Log levels

The `LOG_LEVEL` key of `.env` sets the lowest level written, `debug` by default:

```dotenv
LOG_LEVEL=warning
```

## What Orbel logs for you

| When | Line |
| --- | --- |
| An error of `500` or more | `ERROR Request failed: RuntimeException: Disk is full {"exception":{...},"method":"POST","path":"/v1/users","request_id":"..."}` |
| Each request, with debug on | `INFO GET /v1/users 200 3.1 ms {"request_id":"9f2c1ab3e4d5f607"}` |

A `404`, a `422` or any other error below `500` is an answer to the client, not an error of the API, so it is not
logged.

## Keeping the log safe

Orbel leaves the query string, the headers, the body and the arguments of the calls out of the log, and writes the line
breaks and control characters of a value as escapes, so that a client cannot forge a line. Give what a client sent as a
value of the context, `['name' => $name]`, never inside the message. A value can still contain text that looks like
`{"request_id":"..."}`: within a request, only the last `request_id` of a line is the real one.

The rest is up to you: never log a password, a token or a whole input, and never put a secret in the message of an
exception or in a path.

## Using another logger

Bind any PSR-3 logger in `bootstrap/app.php`, and Orbel writes to it too:

```php
$app->container->instance(LoggerInterface::class, $logger);
```

The lines of Orbel give it the exception in `exception`, and the id of the request in `request_id`. To add
the id to your own lines, read the `RequestId` in the controller, or in a [middleware](./middleware) from
`$request->getAttribute(RequestId::class)`.
