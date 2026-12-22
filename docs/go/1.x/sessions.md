# Sessions

## Introduction

A session lets your API remember who is calling it, from one request to the next. An Orbel session is an opaque
token that the client sends in the `Authorization: Bearer <token>` header. Only the SHA-256 hash of the token is
stored, in the cache, for `SESSION_LIFETIME` seconds.

## Signing in

The handlers of sign-in live in the interface layer of a domain, such as `internal/auth/interfaces`. They check
the credentials through `application.Service`, then start a session:

```go
// Create answers POST /v1/sessions: a session for the account of the credentials, 401 otherwise.
func (h *Handler) Create(r *orbel.Request, params application.Credentials) (*orbel.Response, error) {
	account, err := h.service.SignIn(r.Context(), params)
	if err != nil {
		return nil, err
	}

	session, err := h.sessions.Start(r.Context(), account)
	if err != nil {
		return nil, err
	}

	return &orbel.Response{Status: http.StatusCreated, Body: SessionResponse{Token: session.Token()}}, nil
}
```

`h.sessions` is `app.Sessions()`, given to the handler by its constructor, `NewHandler(service, app.Sessions())`.

> [!TIP]
> Check a password against its stored hash with `bcrypt.CompareHashAndPassword`, and answer the same `401` to a
> wrong email and to a wrong password.

## Protecting routes

The `RequireSession` method of a route only lets requests with a valid token through:

```go
orbel.Get(r, "/me", me.Show).RequireSession()
```

Without a valid token, the route answers `401` with `WWW-Authenticate: Bearer`.

### Reading the session

Behind `RequireSession`, the handler decodes what the session holds:

```go
var account auth.Account
if err := r.Session().Decode(&account); err != nil {
	return Response{}, err
}
```

## Rotating and ending sessions

`h.sessions.Rotate` gives a session a new token, for example after a change of password. A token is rotated once: when
two requests rotate it at the same moment, the second one answers `401`. To sign a user out, end the session:

```go
err := h.sessions.End(r.Context(), r.Session())
```

## Cookies for browsers

With `SESSION_COOKIE=true`, the session may also live in the `__Host-orbel_session` cookie, which is `HttpOnly`,
`Secure` and `SameSite=Lax`. Answer the sign-in with the cookie, and give the CSRF token in the body:

```go
return (&orbel.Response{Status: http.StatusCreated, Body: SessionResponse{CSRF: session.CSRFToken()}}).
	WithCookie(h.sessions.Cookie(session)), nil
```

The browser sends that token in the `X-CSRF-Token` header of every `POST`, `PUT`, `PATCH` and `DELETE`. On sign out,
answer with `.WithCookie(h.sessions.ExpiredCookie())`.

A browser page of another origin also needs [CORS with credentials](./cors#credentials).

## Several instances

The sessions live in files, for one instance of the API. For several instances, set `Config.SessionStore` to a store
that they share, such as Redis. Give it a `Take` method too, which removes a key and tells whether it was there, so that
a token is rotated once among all the instances:

```go
Take(ctx context.Context, key string) (bool, error)
```
