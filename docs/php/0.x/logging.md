# Logging

Ask for `Psr\Log\LoggerInterface` in a constructor and write a line:

```php
final readonly class UserController
{
    public function __construct(private UserRepository $users, private LoggerInterface $logger) {}

    public function store(Input $input): UserResource
    {
        $user = $this->users->create($input);
        $this->logger->info('User {id} created', ['id' => $user->id]);

        return UserResource::make($user);
    }
}
```

Each message is one readable line on the standard error, where `orbel serve` and `orbel logs -f api` show it:

```text
2026-12-19 21:00:01 INFO User 3 created
```

`{id}` takes the context value of that name; the other values follow as JSON. The levels are `debug`,
`info`, `notice`, `warning`, `error`, `critical`, `alert` and `emergency`.

## Level

`LOG_LEVEL` in `.env` sets the lowest level written, `debug` by default:

```ini
LOG_LEVEL=warning
```

## What Orbel logs for you

| When | Line |
| --- | --- |
| An unexpected error, the cause of a `500` | `ERROR RuntimeException: Disk is full {"at":"src/Users/UserRepository.php:12"}` |
| Each request, in development (`APP_DEBUG=true`) | `INFO GET /v1/users 200 3.1 ms 9f2c1ab3e4d5f607` |

A `404`, a `422` or any other `HttpException` is an answer to the client, not an error of the API: it is not
logged. The request line leaves out the query string, which can hold secrets, and carries the `X-Request-Id`
of the response, to find the line of a request a client reports.
