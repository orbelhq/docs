# Sessions

## Introduction

A session lets your API remember who is calling it, from one request to the next. Orbel sessions are opaque bearer
tokens: random strings that the client sends in the `Authorization` header. Only a SHA-256 hash of each token is
stored, in the [cache](./cache), so a leaked cache does not leak the sessions.

A session lasts `SESSION_LIFETIME` seconds: two hours by default, and 2147483 at most, about 24 days.

## Making the sessions

A session names its account, by a text that never changes such as its id, and holds values of your own, in a
`@Serializable` class:

```kotlin
/** What a session holds. */
@Serializable
data class SignedIn(
    val accountId: AccountId,
    val role: String,
)
```

`bootstrap/Routes.kt` makes the sessions once, and gives them to the domains that need them:

```kotlin
val sessions = app.sessions<SignedIn>()
app.version(1, accountRoutes(app, sessions), purchaseRoutes(app, sessions))
```

## Starting a session

A client signs in with its email and its password, which are params like any other:

```kotlin
/** The email and the password of an account. */
@Serializable
data class SignInParams(
    @Email @Max(254) val email: String,
    @Min(12) @Max(200) val password: String,
)
```

The accounts store a hash of the password, never the password itself. Java has what it takes, in a file of the
domain such as `accounts/Passwords.kt`:

```kotlin
private const val ROUNDS = 600_000
private const val SALT_BYTES = 16
private const val HASH_BITS = 256

/** The salt and the hash of a password, for the storage. */
suspend fun hashOf(password: String): String {
    val salt = ByteArray(SALT_BYTES).also(SecureRandom()::nextBytes)
    return "${encoded(salt)}.${encoded(derive(password, salt))}"
}

/** Whether a password is the one of a hash. */
suspend fun isPassword(
    password: String,
    hash: String,
): Boolean {
    val (salt, expected) = hash.split('.').map(Base64.getDecoder()::decode)
    return MessageDigest.isEqual(derive(password, salt), expected)
}

/** Slow on purpose, so it leaves the threads that answer the requests. */
private suspend fun derive(
    password: String,
    salt: ByteArray,
): ByteArray =
    withContext(Dispatchers.Default) {
        val key = PBEKeySpec(password.toCharArray(), salt, ROUNDS, HASH_BITS)
        SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(key).encoded
    }

private fun encoded(bytes: ByteArray): String = Base64.getEncoder().encodeToString(bytes)
```

The service checks the credentials against the stored hash. It compares the hash of nobody when the email is unknown, so
that both refusals take the same time and nobody learns which emails exist:

```kotlin
/** The hash of a password that nobody has. */
private const val NO_ONE = "AAAAAAAAAAAAAAAAAAAAAA==.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="
```

```kotlin
/** The account of the credentials, `null` when they are wrong. */
suspend fun signIn(params: SignInParams): Account? {
    val account = table.first { Account::email eq params.email.lowercase() }
    val isRight = isPassword(params.password, account?.passwordHash ?: NO_ONE)
    return account.takeIf { isRight }
}
```

The controller receives the `Sessions<SignedIn>` in its constructor, and starts the session with `start`:

```kotlin
/** Starts a session for the account of the credentials, 401 when they are wrong. */
private suspend fun start(params: SignInParams): Session<SignedIn> {
    val account =
        service.signIn(params)
            ?: throw HttpProblem(401, "Wrong email or password.", "WWW-Authenticate" to "Bearer")
    return sessions.start("${account.id.value}", SignedIn(account.id, account.role))
}
```

The endpoint gives the token of the session to the client, once:

```kotlin
/** Gives the token of a session, once. */
@Serializable
data class TokenResponse(
    val token: String,
)
```

```kotlin
/** Answers the token of a new session. */
suspend fun signIn(params: SignInParams): TokenResponse = TokenResponse(start(params).token)
```

> [!TIP]
> Limit how often a client may try a password: [Rate limiting](./rate-limiting#one-route) shows a limit for one route.

## Protecting routes

`requireSession`, on a route or on a [group](./routing#route-groups), only lets requests with a valid token through:

```kotlin
group("/me") {
    requireSession(sessions)
    get("") {
        summary = "Show my account"
        handle(accounts::show)
    }
    post("/renew") {
        summary = "Renew my token"
        handle(accounts::renew)
    }
    delete("/session") {
        summary = "Sign out"
        handle(accounts::signOut)
    }
}
```

The client sends its token in the `Authorization` header:

```bash
curl http://localhost:8000/v1/me -H 'Authorization: Bearer <token>'
```

Without a valid token, the answer is `401` with `WWW-Authenticate: Bearer`; a wrong or expired token adds
`error="invalid_token"`.

### Reading the session

Behind `requireSession`, a handler may take the session as an argument. Its `values` are those that it was started with:

```kotlin
/** Answers the account that is signed in. */
suspend fun show(session: Session<SignedIn>): AccountResponse = service.find(session.values.accountId).toResponse()
```

### Checking a role

The values of the session are typed. This handler only answers administrators:

```kotlin
/** Answers what each user spent, to an administrator. */
suspend fun show(session: Session<SignedIn>): List<Total> {
    if (session.values.role != "admin") throw HttpProblem(403, "Admins only.")
    return service.perUser()
}
```

## Rotating a session

`rotate` gives a session a new token. The old one stops working, so a token that leaked before is of no use. Do it when
a user confirms a password, before a sensitive action:

```kotlin
/** Gives the session a new token. */
suspend fun renew(session: Session<SignedIn>): TokenResponse = TokenResponse(sessions.rotate(session).token)
```

The session keeps what it was started with. When the role of an account changes, [end its sessions](#ending-a-session):
the next sign-in reads the new role. A token is rotated once. When two requests rotate it at the same moment, the second
one answers `401`.

## Ending a session

To log a user out, end the session. Its token stops working at once:

```kotlin
/** Ends the session. */
suspend fun signOut(session: Session<SignedIn>): Unit = sessions.end(session)
```

When the password of an account changes, or when the account is closed, end all of its sessions at once:

```kotlin
sessions.endAll(session.account)
```

## Cookies for browsers

For an API called by a browser page, set `SESSION_COOKIE=true` in `.env`. `requireSession` then also accepts the
`__Host-orbel_session` cookie, which the answer of the sign-in sets. The page needs the CSRF token of the session, so
the response gives it in place of the token:

```kotlin
/** Gives the CSRF token of a session, whose own token is in the cookie. */
@Serializable
data class BrowserResponse(
    val csrfToken: String,
)
```

```kotlin
/** Sets the cookie of a new session, and answers its CSRF token. */
suspend fun signInBrowser(params: SignInParams): Reply<BrowserResponse> {
    val session = start(params)
    return Reply(BrowserResponse(session.csrfToken), "Set-Cookie" to sessions.cookie(session))
}
```

The cookie is `HttpOnly`, `Secure` and `SameSite=Lax`. After a [rotation](#rotating-a-session), set it again and give the
new CSRF token, never the token itself:

```kotlin
/** Gives the session a new token, in a new cookie, and answers its CSRF token. */
suspend fun renewBrowser(session: Session<SignedIn>): Reply<BrowserResponse> {
    val renewed = sessions.rotate(session)
    return Reply(BrowserResponse(renewed.csrfToken), "Set-Cookie" to sessions.cookie(renewed))
}
```

When the user signs out, remove it from the browser. A `Reply` of
`Unit` answers `204`:

```kotlin
/** Ends the session, and removes its cookie. */
suspend fun signOutBrowser(session: Session<SignedIn>): Reply<Unit> {
    sessions.end(session)
    return Reply(Unit, "Set-Cookie" to sessions.expiredCookie())
}
```

> [!WARNING]
> A request sent with the cookie that is not `GET` or `HEAD` must carry the CSRF token of the session
> in the `X-CSRF-Token` header, or it answers `403`. The bearer token needs no CSRF token.
> A `GET` is never checked, so a `GET` route must change nothing.

A page of another origin also needs [CORS with credentials](./cors#credentials).

## Several servers

The sessions live in the [cache](./cache), in files, for one server. Several servers share them through the database.
Create the table with a migration:

```sql
CREATE TABLE sessions (id VARCHAR(64) PRIMARY KEY, content TEXT NOT NULL, expires_at BIGINT NOT NULL);
CREATE INDEX sessions_expires_at ON sessions (expires_at);
```

Then give the sessions their store, in `bootstrap/Routes.kt`:

```kotlin
val sessions = app.sessions<SignedIn>(DatabaseSessions(app.database))
```

A running API deletes the expired sessions by itself, every hour. For another store, write a class with the methods of
`SessionStore`: `read`, `write`, `delete` and `prune`.

The [rate limits](./rate-limiting#several-servers) are still counted by each server, unless you give them a counter that
they share, such as `app.counter`.
