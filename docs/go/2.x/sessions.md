# Sessions

## Introduction

A session lets your API remember who is calling it, from one request to the next. Orbel sessions are opaque bearer
tokens: random strings that the client sends in the `Authorization` header. Only a SHA-256 hash of each token is
stored, in the [cache](./cache), so a leaked cache does not leak the sessions.

A session lasts `SESSION_LIFETIME` seconds, two hours by default and 400 days at most.

## Starting a session

A client signs in with its email and its password, which are params like any other:

```go
// SignInParams are the email and the password of an account.
type SignInParams struct {
	Email    string `json:"email" validate:"required,email,lowercase,max=254"`
	Password string `json:"password" validate:"required,max=72"`
}
```

The service checks them against the stored hash, with the package `golang.org/x/crypto/bcrypt`. It compares a fixed hash
when the email is unknown, so that both refusals take the same time and nobody learns which emails exist:

```go
// noOne is the hash of a password that nobody has, made once with bcrypt.GenerateFromPassword.
const noOne = "$2a$10$MLRZT.RUsj3y1DeaQhPE0eUXm.wE2xz0OFFwTpWR2JLJYI2Lnjt1y"

// credentials select the account of an email.
type credentials struct {
	Email string `json:"email"`
}

// SignIn is the account of the credentials, and whether they are right.
func (s *Service) SignIn(ctx context.Context, in SignInParams) (Account, bool, error) {
	account, isKnown, err := s.table.First(ctx, credentials{Email: in.Email})
	if err != nil {
		return Account{}, false, err
	}

	hash := account.PasswordHash
	if !isKnown {
		hash = noOne
	}

	isRight := bcrypt.CompareHashAndPassword([]byte(hash), []byte(in.Password)) == nil

	return account, isKnown && isRight, nil
}
```

The handler receives `app.Sessions()` in its constructor, and starts the session with `Start`. A session names its
account, by a text that never changes such as its id, and holds a struct of your own:

```go
// SignedIn is what a session holds beside its account.
type SignedIn struct {
	Role string `json:"role"`
}

// start starts a session for the account of the credentials, 401 when they are wrong.
func (h *Handler) start(r *orbel.Request, in SignInParams) (*orbel.Session, error) {
	account, isRight, err := h.service.SignIn(r.Context(), in)
	if err != nil {
		return nil, err
	}

	if !isRight {
		return nil, problem.New(http.StatusUnauthorized, "Wrong email or password.")
	}

	return h.sessions.Start(r.Context(), strconv.Itoa(account.ID), SignedIn{Role: account.Role})
}
```

The endpoint gives the token of the session to the client, once:

```go
// TokenResponse gives the token of a session, once.
type TokenResponse struct {
	Token string `json:"token"`
}

// SignIn answers the token of a new session.
func (h *Handler) SignIn(r *orbel.Request, in SignInParams) (TokenResponse, error) {
	session, err := h.start(r, in)
	if err != nil {
		return TokenResponse{}, err
	}

	return TokenResponse{Token: session.Token()}, nil
}
```

> [!TIP]
> Limit how often a client may try a password: [Rate limiting](./rate-limiting#one-route) shows a limit for one route.

## Protecting routes

The `RequireSession` method of a route, or of a [group](./routing#route-groups), only lets requests with a valid token
through:

```go
orbel.Group("/me").RequireSession().Routes(
	orbel.Get("", handler.Show).Summary("Show my account"),
	orbel.Post("/renew", handler.Renew).Summary("Renew my token"),
	orbel.Delete("/session", handler.SignOut).Summary("Sign out"),
),
```

The client sends its token in the `Authorization` header:

```bash
curl http://localhost:8000/v1/me -H 'Authorization: Bearer <token>'
```

Without a valid token, the answer is `401` with `WWW-Authenticate: Bearer`; a wrong or expired token adds
`error="invalid_token"`.

### Reading the session

Behind `RequireSession`, `r.Session()` gives the session, whose `Account` is the one that it was started for:

```go
// Show answers the account that is signed in.
func (h *Handler) Show(r *orbel.Request, _ orbel.None) (Response, error) {
	id, err := strconv.Atoi(r.Session().Account())
	if err != nil {
		return Response{}, err
	}

	account, err := h.service.Find(r.Context(), id)

	return NewResponse(account), err
}
```

### Checking a role

`Decode` reads what the session was started with, in a struct with the same `json` tags. This handler only answers
administrators:

```go
// Show answers what each user spent, to an administrator.
func (h *Handler) Show(r *orbel.Request, _ orbel.None) ([]orders.Total, error) {
	var signedIn struct {
		Role string `json:"role"`
	}

	if err := r.Session().Decode(&signedIn); err != nil {
		return nil, err
	}

	if signedIn.Role != "admin" {
		return nil, problem.New(http.StatusForbidden, "Admins only.")
	}

	return h.service.PerUser(r.Context())
}
```

## Rotating a session

`Rotate` gives a session a new token. The old one stops working, so a token that leaked before is of no use. Do it when
a user confirms a password, before a sensitive action:

```go
// Renew gives the session a new token.
func (h *Handler) Renew(r *orbel.Request, _ orbel.None) (TokenResponse, error) {
	session, err := h.sessions.Rotate(r.Context(), r.Session())
	if err != nil {
		return TokenResponse{}, err
	}

	return TokenResponse{Token: session.Token()}, nil
}
```

The session keeps what it was started with. When the role of an account changes, [end its sessions](#ending-a-session):
the next sign-in reads the new role. A token is rotated once. When two requests rotate it at the same moment, the second
one answers `401`.

## Ending a session

To log a user out, end the session. Its token stops working at once:

```go
// SignOut ends the session.
func (h *Handler) SignOut(r *orbel.Request, _ orbel.None) (orbel.None, error) {
	return orbel.None{}, h.sessions.End(r.Context(), r.Session())
}
```

When the password of an account changes, or when the account is closed, end all of its sessions at once:

```go
return orbel.None{}, h.sessions.EndAll(r.Context(), r.Session().Account())
```

## Cookies for browsers

For an API called by a browser page, set `SESSION_COOKIE=true` in `.env`. `RequireSession` then also accepts the
`__Host-orbel_session` cookie, which the answer of the sign-in sets. The page needs the CSRF token of the session, so
the response gives it in place of the token:

```go
// BrowserResponse gives the CSRF token of a session, whose own token is in the cookie.
type BrowserResponse struct {
	CSRF string `json:"csrf"`
}

// SignInBrowser sets the cookie of a new session, and answers its CSRF token.
func (h *Handler) SignInBrowser(r *orbel.Request, in SignInParams) (orbel.Response[BrowserResponse], error) {
	session, err := h.start(r, in)
	if err != nil {
		return orbel.Response[BrowserResponse]{}, err
	}

	answer := orbel.Response[BrowserResponse]{Body: BrowserResponse{CSRF: session.CSRFToken()}}

	return answer.WithCookie(h.sessions.Cookie(session)), nil
}
```

The cookie is `HttpOnly`, `Secure` and `SameSite=Lax`. When the user signs out, remove it from the browser:

```go
// SignOutBrowser ends the session, and removes its cookie.
func (h *Handler) SignOutBrowser(r *orbel.Request, _ orbel.None) (orbel.Response[orbel.None], error) {
	err := h.sessions.End(r.Context(), r.Session())

	return orbel.Response[orbel.None]{}.WithCookie(h.sessions.ExpiredCookie()), err
}
```

> [!WARNING]
> A request sent with the cookie that is not `GET`, `HEAD` or `OPTIONS` must carry the CSRF token of the session
> in the `X-CSRF-Token` header, or it answers `403`. The bearer token needs no CSRF token.

A page of another origin also needs [CORS with credentials](./cors#credentials).

## Several servers

The sessions live in the [cache](./cache), in files, for one server. Several servers share them through the database.
Create the table with a migration:

```sql
CREATE TABLE sessions (id VARCHAR(64) PRIMARY KEY, content TEXT NOT NULL, expires_at BIGINT NOT NULL);
CREATE INDEX sessions_expires_at ON sessions (expires_at);
```

Then give the application its store, in `bootstrap/app.go`:

```go
app.SessionStore(orbel.NewDatabaseSessions(app))
```

An expired session opens nothing, but its row stays, even after `orbel cache prune`. Delete these rows once a day, from
a [command of your own](./command-line#writing-commands), with `orbel.NewDatabaseSessions(app).DeleteExpired(ctx)`. For
another store, write a type with the three methods of `orbel.SessionStore`: `Get`, `Set` and `Delete`.

The [rate limits](./rate-limiting#several-servers) are still counted by each server, unless you give them a counter to
share.
