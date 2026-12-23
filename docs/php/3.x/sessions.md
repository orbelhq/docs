# Sessions

## Introduction

A session lets your API remember who is calling it, from one request to the next. Orbel sessions are opaque bearer
tokens: random strings that the client sends in the `Authorization` header. Only a SHA-256 hash of each token is
stored, in the [cache](./cache), so a leaked cache does not leak the sessions. Nothing is kept in a global
variable, so sessions work in worker mode.

A session lasts `SESSION_LIFETIME` seconds, two hours by default and 400 days at most.

## Starting a session

A client signs in with its email and its password, which are params like any other:

```php
final class SignInParams extends Params
{
    #[Email, Lowercase, Max(254)]
    public string $email;

    #[Max(200)]
    public string $password;
}
```

The service checks them against the stored hash. It verifies a fixed hash when the email is unknown, so that both
refusals take the same time and nobody learns which emails exist:

```php
final readonly class AccountService
{
    /** The hash of a password that nobody has, made once with password_hash(). */
    private const string NO_ONE = '$2y$12$q0aVQOPVvZC8xTuT.0a8SOUTv/vxKlnmbgXQBgNuGtWoIGgBWZfmi';

    /** @var Table<Account> */
    private Table $table;

    public function __construct(Tables $tables)
    {
        $this->table = $tables->of(Account::class);
    }

    public function signIn(SignInParams $params): ?Account
    {
        $account = $this->table->first(['email' => $params->email]);
        $isRight = password_verify($params->password, $account->password_hash ?? self::NO_ONE);

        return $isRight ? $account : null;
    }
}
```

The controller starts the session with `Sessions::start`, and gives its token to the client once. A session names its
account, by a text that never changes such as its id, and holds the values that you give:

```php
public function signIn(SignInParams $params, Sessions $sessions): TokenResponse
{
    $account = $this->service->signIn($params) ?? throw new HttpException(401, 'Wrong email or password.');

    return TokenResponse::of($sessions->start((string) $account->id, ['role' => $account->role]));
}
```

`TokenResponse` is a response like any other, whose model is the session:

```php
/**
 * @extends Response<Session>
 */
final class TokenResponse extends Response
{
    public string $token;
}
```

> [!TIP]
> Limit how often a client may try a password: [Rate limiting](./rate-limiting#one-route) shows a limit for one route.

## Protecting routes

The `requireSession` method of a route, or of a [group](./routing#route-groups), only lets requests with a valid token
through:

```php
Route::get('/me', [AccountController::class, 'me'])
    ->summary('Show my account')
    ->requireSession();
```

The client sends its token in the `Authorization` header:

```bash
curl http://localhost:8000/v1/me -H 'Authorization: Bearer <token>'
```

Without a valid token, the answer is `401` with `WWW-Authenticate: Bearer`; a wrong or expired token adds
`error="invalid_token"`.

### Reading the session

Behind `requireSession`, the controller asks for the `Session` by its type. `account` is the account that it was started
for:

```php
public function me(Session $session): AccountResponse
{
    return AccountResponse::of($this->service->find((int) $session->account));
}
```

`$session->string('role')` and `$session->int('team_id')` read a value that it was started with, by its name and its type.
They answer `401` when the session does not hold it, such as one that was started before you added the value: the client
signs in again. `$session->values` holds every value.

## Rotating a session

When a user gains new rights, give the session a new token with `Sessions::rotate`. The
old token stops working, so a token that leaked before is of no use:

```php
public function renew(Session $session, Sessions $sessions): TokenResponse
{
    return TokenResponse::of($sessions->rotate($session));
}
```

A token is rotated once. When two requests rotate it at the same moment, the second one answers `401`.

## Ending a session

To log a user out, end the session. Its token stops working at once:

```php
public function signOut(Session $session, Sessions $sessions): void
{
    $sessions->end($session);
}
```

When the password of an account changes, or when the account is closed, end all of its sessions at once:

```php
$sessions->endAll($session->account);
```

## Cookies for browsers

For an API called by a browser page, set `SESSION_COOKIE=true` in `.env`. `requireSession` then also accepts the
`__Host-orbel_session` cookie, which the answer of the sign-in sets. The page needs the CSRF token of the session, so the
response gives it in place of the token:

```php
/**
 * @extends Response<Session>
 */
final class BrowserSessionResponse extends Response
{
    public string $csrf;

    #[Override]
    public static function of(object $model): static
    {
        $response = parent::of($model);
        $response->csrf = $model->csrf();

        return $response;
    }
}
```

The controller adds the cookie to the answer:

```php
public function signInBrowser(SignInParams $params, Sessions $sessions): ResponseInterface
{
    $account = $this->service->signIn($params) ?? throw new HttpException(401, 'Wrong email or password.');
    $session = $sessions->start((string) $account->id, ['role' => $account->role]);

    return JsonResponse::ok(BrowserSessionResponse::of($session))
        ->withHeader('Set-Cookie', $sessions->cookie($session));
}
```

The cookie is `HttpOnly`, `Secure` and `SameSite=Lax`. When the user signs out, `$sessions->cookie(null)` gives the header
that removes it.

> [!WARNING]
> A request sent with the cookie that is not `GET`, `HEAD` or `OPTIONS` must carry the CSRF token of the session
> in the `X-CSRF-Token` header, or it answers `403`. The bearer token needs no CSRF token.

## Several servers

The sessions live in the [cache](./cache), in files, for one server. Several servers share them through the database.
Create the table with a migration:

```sql
CREATE TABLE sessions (id VARCHAR(64) PRIMARY KEY, content TEXT NOT NULL, expires_at BIGINT NOT NULL);
CREATE INDEX sessions_expires_at ON sessions (expires_at);
```

Then give the application its store, `DatabaseSessions`, in `bootstrap/app.php`:

```php
use Orbel\Database\Database;
use Orbel\Foundation\Application;
use Orbel\Session\DatabaseSessions;
use Orbel\Session\SessionStore;

return static function (Application $app): Application {
    $database = $app->container->make(Database::class);
    $app->container->instance(SessionStore::class, new DatabaseSessions($database));

    return $app->throttle(requests: 60, seconds: 60);
};
```

An expired session opens nothing, but its row stays: call `deleteExpired()` of `DatabaseSessions` once a day, from a
[command](./command-line#writing-commands) of your own. For another store, write a class that implements
`Orbel\Session\SessionStore`.

The [rate limits](./rate-limiting) are still counted by each server. To count them together, put a class that implements
`Orbel\Cache\Counter` in the container, before `throttle`. Its one method adds one to a key, keeps it for a number of
seconds and returns the new count.
