# Sessions

Orbel sessions are opaque bearer tokens: random strings that the client sends in the `Authorization`
header. Only a SHA-256 hash of each token is stored, in the [cache](./cache), so a leaked cache does not
leak sessions. Nothing is kept in a global, so sessions work in worker mode.

## Start a session

After checking the credentials, start a session and return its token once:

```php
public function login(
    Input $input,
    Sessions $sessions,
): ResponseInterface
{
    $user = $this->users->authenticate(
        $input->string('email'),
        $input->string('password'),
    )
        ?? throw new HttpException(401, 'Wrong email or password.');

    $session = $sessions->start(['user_id' => $user->id]);

    return Json::created(new TokenResource($session->token));
}
```

## Protect a route

```php
$router->get('/me', [AccountController::class, 'me'])
    ->middleware(RequireSession::class);
```

```bash
curl http://localhost:8000/v1/me -H 'Authorization: Bearer <token>'
```

Without a valid token, the answer is `401` with `WWW-Authenticate: Bearer`. Behind the middleware, the
controller asks for the `Session`:

```php
public function me(Session $session): UserResource
{
    $user = $this->users->find($session->get('user_id'));

    return new UserResource($user);
}
```

## End a session

```php
public function logout(Session $session, Sessions $sessions): null
{
    $sessions->end($session);

    return null;
}
```

A session lasts `SESSION_LIFETIME` seconds (2 hours by default).
