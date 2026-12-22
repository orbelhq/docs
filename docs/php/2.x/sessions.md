# Sessions

## Introduction

A session lets your API remember who is calling it, from one request to the next. Orbel sessions are opaque bearer
tokens: random strings that the client sends in the `Authorization` header. Only a SHA-256 hash of each token is
stored, in the [cache](./cache), so a leaked cache does not leak the sessions. Nothing is kept in a global
variable, so sessions work in worker mode.

A session lasts `SESSION_LIFETIME` seconds, two hours by default.

## Starting a session

After checking the credentials of a user, start a session with `Sessions::start` and return its token once:

```php
public function login(Input $input, Sessions $sessions): TokenResource
{
    $user = $this->service->authenticate(
        $input->string('email'),
        $input->string('password'),
    )
        ?? throw new HttpException(401, 'Wrong email or password.');

    $session = $sessions->start(['user_id' => $user->id]);

    return TokenResource::make($session); // a POST answers 201
}
```

## Protecting routes

The `RequireSession` middleware only lets requests with a valid token through:

```php
$router->get('/me', [AccountController::class, 'me'])
    ->middleware(RequireSession::class);
```

The client sends its token in the `Authorization` header:

```bash
curl http://localhost:8000/v1/me -H 'Authorization: Bearer <token>'
```

Without a valid token, the answer is `401` with `WWW-Authenticate: Bearer`.

### Reading the session

Behind the middleware, the controller asks for the `Session` and reads the values it was started with, in
`$session->values` or one by one:

```php
public function me(Session $session): UserResource
{
    return UserResource::make($this->service->find($session->get('user_id')));
}
```

## Rotating a session

When a user signs in again or changes their password, give the session a new token with `Sessions::rotate`. The
old token stops working, so a token that leaked before is of no use:

```php
$session = $sessions->rotate($session);

return TokenResource::make($session);
```

A token is rotated once. When two requests rotate it at the same moment, the second one answers `401`.

## Ending a session

To log a user out, end the session. Its token stops working at once:

```php
public function logout(Session $session, Sessions $sessions): void
{
    $sessions->end($session);
}
```

## Cookies for browsers

For an API called by a browser page, set `SESSION_COOKIE=true` in `.env`. `RequireSession` then also accepts the
`__Host-orbel_session` cookie, and the login answer sets it:

```php
return Json::created(TokenResource::make($session))
    ->withHeader('Set-Cookie', $sessions->cookie($session));
```

The cookie is `HttpOnly`, `Secure` and `SameSite=Lax`. For the logout, `$sessions->cookie(null)` gives the header
that removes it.

> [!WARNING]
> A request sent with the cookie that is not `GET`, `HEAD` or `OPTIONS` must carry the CSRF token of the session
> in the `X-CSRF-Token` header, or it answers `403`. Give the token to the page with the login answer, from
> `$session->csrf()`. The bearer token needs no CSRF token.

## Several servers

The sessions live in the [cache](./cache), in files, for one server. For several servers, give the application a store
that they share, such as Redis. In `bootstrap/app.php`, add these lines before the `Throttle` is created:

```php
use Psr\SimpleCache\CacheInterface; // with the other imports, at the top of the file

$services->instance(CacheInterface::class, $cache);
$services->instance(Counter::class, $counter);
```

`$cache` is any PSR-16 cache. `$counter` is an object of your own that implements `Orbel\Cache\Counter`. Its one method
adds one to a key, keeps it for a number of seconds and returns the new count. It must count exactly when several
servers call it at once, as `INCR` does in Redis.

Give both. The cache keeps the sessions, and the counter makes sure that a token is rotated once among all the servers.
The [rate limits](./rate-limiting) are counted with it too: behind a load balancer, also set `TRUSTED_PROXIES`.
