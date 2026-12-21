# Sessions

A session is an opaque token that a client sends in `Authorization: Bearer <token>`. Only its SHA-256 is stored,
in the cache, for `SESSION_LIFETIME` seconds.

## Sign in

The handlers of sign-in live in the interface layer of a domain, `internal/auth/authapi`. They check the
credentials through `auth.Service`, then start a session:

```go
// Create answers POST /v1/sessions: a session for the account of the credentials, 401 otherwise.
func (h *Handler) Create(r *orbel.Request, params auth.Credentials) (*orbel.Response, error) {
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

`h.sessions` is `app.Sessions()`, given to `authapi.NewHandler(service, app.Sessions())`. Check a password
against a stored hash, with `bcrypt.CompareHashAndPassword`; a wrong email and a wrong password answer the same
`401`.

## Protect a route

```go
orbel.Get(r, "/me", me.Show).RequireSession()
```

Without a valid token, the route answers `401` with `WWW-Authenticate: Bearer`. The handler reads what the
session holds:

```go
var account auth.Account
if err := r.Session().Decode(&account); err != nil {
	return Response{}, err
}
```

Sign out with `h.sessions.End(r.Context(), r.Session())`. `h.sessions.Rotate` gives a session a new token.

## In a browser

With `SESSION_COOKIE=true`, the session can also live in the cookie `__Host-orbel_session`: `HttpOnly`,
`Secure`, `SameSite=Lax`. Answer the sign-in with it and give the CSRF token:

```go
return (&orbel.Response{Status: http.StatusCreated, Body: SessionResponse{CSRF: session.CSRFToken()}}).
	WithCookie(h.sessions.Cookie(session)), nil
```

The browser sends that token in `X-CSRF-Token` on every `POST`, `PUT`, `PATCH` and `DELETE`. On sign out, answer
with `.WithCookie(h.sessions.ExpiredCookie())`. A browser of another origin also needs
[CORS with credentials](./cors).
