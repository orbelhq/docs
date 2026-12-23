# Sessions

## Introduction

A session lets your API remember who is calling it, from one request to the next. Orbel sessions are opaque bearer
tokens: random strings that the client sends in the `Authorization` header. Only a SHA-256 hash of each token is
stored, in the [cache](./cache), so a leaked cache does not leak the sessions.

A session lasts `SESSION_LIFETIME` seconds, two hours by default and 400 days at most.

## Starting a session

A client signs in with its email and its password, which are params like any other:

```rust
/// The email and the password of an account.
#[derive(Deserialize, JsonSchema)]
pub(crate) struct SignInParams {
    #[schemars(length(max = 254), email)]
    pub(crate) email: String,
    #[schemars(length(min = 1, max = 72))]
    pub(crate) password: String,
}
```

The struct does not derive `Debug`, so that no log ever shows a password.

The accounts store a hash of the password, never the password itself. The crate `argon2` computes it, which you add with
`cargo add argon2`. Write it in a file of the domain, such as `src/accounts/password.rs`:

```rust
use std::sync::LazyLock;

use argon2::password_hash::phc::PasswordHash;
use argon2::{Argon2, PasswordHasher, PasswordVerifier};

/// The hash of a password that nobody has.
static NO_ONE: LazyLock<String> = LazyLock::new(|| hash_of("").unwrap_or_default());

/// The hash of a password, as an account stores it.
pub(crate) fn hash_of(password: &str) -> Result<String, argon2::password_hash::Error> {
    Ok(Argon2::default().hash_password(password.as_bytes())?.to_string())
}

/// Tells whether the password has this hash. Without a hash, it takes as long, and answers no.
pub(crate) fn is_password(password: &str, hash: Option<&str>) -> bool {
    let known = PasswordHash::new(hash.unwrap_or(&NO_ONE));

    known.is_ok_and(|known| Argon2::default().verify_password(password.as_bytes(), &known).is_ok()) && hash.is_some()
}
```

The service checks the credentials against the stored hash. It compares a hash when the email is unknown too, so that
both refusals take the same time and nobody learns which emails exist. The work is slow on purpose, so `spawn_blocking`
keeps it away from the other requests:

```rust
/// The account of the credentials, `None` when they are wrong.
pub(crate) async fn sign_in(&self, params: SignInParams) -> Result<Option<Account>, StoreError> {
    let account = self.table.select().filter("email", Some(params.email.to_lowercase())).first().await?;
    let hash = account.as_ref().map(|account| account.password_hash.clone());
    let is_right =
        spawn_blocking(move || is_password(&params.password, hash.as_deref())).await.map_err(io::Error::from)?;

    Ok(account.filter(|_| is_right))
}
```

A session names its account, by a text that never changes such as its id, and holds a struct of your own:

```rust
/// What a session holds beside its account.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub(crate) struct SignedIn {
    pub(crate) is_admin: bool,
}
```

The handlers need the service and the sessions, so their state is a struct. Its `start` starts the session:

```rust
/// What the handlers of the accounts use.
#[derive(Debug, Clone)]
pub(crate) struct Accounts {
    pub(crate) service: AccountService,
    pub(crate) sessions: Sessions,
}

impl Accounts {
    /// Starts a session for the account of the credentials: 401 when they are wrong.
    async fn start(&self, params: SignInParams) -> Result<Session<SignedIn>> {
        let account = self.service.sign_in(params).await?.ok_or_else(|| {
            Problem::unauthorized(HeaderValue::from_static("Bearer")).with_detail("Wrong email or password.")
        })?;
        let signed_in = SignedIn { is_admin: account.is_admin };

        Ok(self.sessions.start(&account.id.to_string(), signed_in).await?)
    }
}
```

The `routes` of the domain give it to them:

```rust
.with_state(Accounts { service: AccountService::new(app.storage()), sessions: app.sessions() })
```

The endpoint gives the token of the session to the client, once:

```rust
/// Gives the token of a session, once.
#[derive(Serialize, JsonSchema)]
pub(crate) struct TokenResponse {
    pub(crate) token: String,
}
```

```rust
/// Answers the token of a new session.
pub(crate) async fn sign_in(
    State(accounts): State<Accounts>,
    Json(params): Json<SignInParams>,
) -> Result<Resource<TokenResponse>> {
    let session = accounts.start(params).await?;

    Ok(Resource(TokenResponse { token: session.token().to_owned() }))
}
```

> [!TIP]
> Limit how often a client may try a password: [Rate limiting](./rate-limiting#one-route) shows a limit for one route.

## Protecting routes

The `require_session` method of a route, or of a [group](./routing#route-groups), only lets requests with a valid token
through:

```rust
let me = Routes::new([
    get("", handlers::show).summary("Show my account"),
    post("/renew", handlers::renew).summary("Renew my token"),
    delete("/session", handlers::sign_out).summary("Sign out"),
]);

Routes::new([post("/sessions", handlers::sign_in).summary("Sign in")])
    .group("/me", me.require_session())
```

The client sends its token in the `Authorization` header:

```bash
curl http://localhost:8000/v1/me -H 'Authorization: Bearer <token>'
```

Without a valid token, the answer is `401` with `WWW-Authenticate: Bearer`; a wrong or expired token adds
`error="invalid_token"`.

### Reading the session

Behind `require_session`, the handler takes the `Session`, whose `account` is the one that it was started for:

```rust
/// Shows the account that is signed in.
pub(crate) async fn show(
    State(accounts): State<Accounts>,
    session: Session<SignedIn>,
) -> Result<Resource<AccountResponse>> {
    let id = session.account().parse().map_err(Problem::internal)?;

    Ok(Resource(accounts.service.find(id).await?.into()))
}
```

### Checking a role

The `values` of the session are what it was started with. This handler only answers administrators:

```rust
/// What each user spent, to an administrator.
pub(crate) async fn show(
    State(service): State<StatsService>,
    session: Session<SignedIn>,
) -> Result<Resource<Vec<Total>>> {
    if !session.values.is_admin {
        return Err(Problem::new(StatusCode::FORBIDDEN, "Admins only."));
    }

    Ok(Resource(service.totals().await?))
}
```

## Rotating a session

`rotate` gives a session a new token. The old one stops working, so a token that leaked before is of no use. Do it when
a user confirms a password, before a sensitive action:

```rust
/// Gives the session a new token.
pub(crate) async fn renew(
    State(accounts): State<Accounts>,
    session: Session<SignedIn>,
) -> Result<Resource<TokenResponse>> {
    let renewed = accounts.sessions.rotate(session).await?;

    Ok(Resource(TokenResponse { token: renewed.token().to_owned() }))
}
```

The session keeps what it was started with. When the role of an account changes, [end its sessions](#ending-a-session):
the next sign-in reads the new role. A token is rotated once. When two requests rotate it at the same moment, the second
one answers `401`.

## Ending a session

To log a user out, end the session. Its token stops working at once:

```rust
/// Ends the session.
pub(crate) async fn sign_out(State(accounts): State<Accounts>, session: Session<SignedIn>) -> Result<NoContent> {
    accounts.sessions.end(&session).await?;

    Ok(NoContent)
}
```

When the password of an account changes, or when the account is closed, end all of its sessions at once:

```rust
accounts.sessions.end_all(session.account()).await?;
```

## Cookies for browsers

For an API called by a browser page, set `SESSION_COOKIE=true` in `.env`. `require_session` then also accepts the
`__Host-orbel_session` cookie, which the answer of the sign-in sets. The page needs the CSRF token of the session, so
the response gives it in place of the token:

```rust
/// Gives the CSRF token of a session, whose own token is in the cookie.
#[derive(Serialize, JsonSchema)]
pub(crate) struct BrowserResponse {
    pub(crate) csrf: String,
}
```

```rust
/// Sets the cookie of a new session, and answers its CSRF token.
pub(crate) async fn sign_in_browser(
    State(accounts): State<Accounts>,
    Json(params): Json<SignInParams>,
) -> Result<([(header::HeaderName, String); 1], Resource<BrowserResponse>)> {
    let session = accounts.start(params).await?;
    let cookie = accounts.sessions.cookie(&session);

    Ok(([(header::SET_COOKIE, cookie)], Resource(BrowserResponse { csrf: session.csrf_token() })))
}
```

The cookie is `HttpOnly`, `Secure` and `SameSite=Lax`. When the user signs out, remove it from the browser:

```rust
/// Ends the session, and removes its cookie.
pub(crate) async fn sign_out_browser(
    State(accounts): State<Accounts>,
    session: Session<SignedIn>,
) -> Result<([(header::HeaderName, String); 1], NoContent)> {
    accounts.sessions.end(&session).await?;

    Ok(([(header::SET_COOKIE, accounts.sessions.expired_cookie())], NoContent))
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

Then give the application its store, in `src/bootstrap/app.rs`:

```rust
let app = App::new(config);
let sessions = DatabaseSessions::new(app.storage());

app.session_store(sessions)
    .layer(Throttle::new(60, Duration::from_mins(1)))
    .migrations(sqlx::migrate!("src/database/migrations"))
```

An expired session opens nothing, but its row stays, even after `orbel cache prune`. Delete these rows once a day, from
a [command of your own](./command-line#writing-commands), with
`DatabaseSessions::new(app.storage()).delete_expired().await`. The store implements the trait `orbel::SessionStore`, the
one of [tower-sessions](https://docs.rs/tower-sessions-core), so its other stores work too, such as the one for Redis.

The [rate limits](./rate-limiting#several-servers) are still counted by each server, unless you give them a counter to
share.
