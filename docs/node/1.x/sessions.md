# Sessions

## Introduction

A session lets your API remember who is calling it, from one request to the next. Orbel sessions are opaque bearer
tokens: random strings that the client sends in the `Authorization` header. Only a SHA-256 hash of each token is
stored, in the [cache](./cache), so a leaked cache does not leak the sessions.

A session lasts `SESSION_LIFETIME` seconds, two hours by default and 400 days at most.

## Starting a session

A client signs in with its email and its password, which are params like any other:

```ts
import { z } from 'zod';

/** The email and the password of an account. */
export const SignInParams = z.object({
  email: z.email().max(254).toLowerCase(),
  password: z.string().min(1).max(72),
});

export type SignInParams = z.infer<typeof SignInParams>;
```

The accounts store a hash of the password, never the password itself. Node.js has what it takes, in a file of the
domain such as `src/accounts/password.ts`:

```ts
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify<string, string, number, Buffer>(scrypt);

/** The salt and the hash of a password, as an account stores them. */
export async function hashOf(password: string, salt = randomBytes(16).toString('hex')): Promise<string> {
  return `${salt}:${(await derive(password, salt, 64)).toString('hex')}`;
}

/** Tells whether the password has this hash. */
export async function isPassword(password: string, hash: string): Promise<boolean> {
  const [salt = ''] = hash.split(':');

  return timingSafeEqual(Buffer.from(await hashOf(password, salt)), Buffer.from(hash));
}

/** The hash of a password that nobody has. */
export const noOne = await hashOf(randomBytes(32).toString('hex'));
```

The service checks the credentials against the stored hash. It compares the hash of nobody when the email is unknown, so
that both refusals take the same time and nobody learns which emails exist:

```ts
/** The account of the credentials, `undefined` when they are wrong. */
async signIn({ email, password }: SignInParams): Promise<Account | undefined> {
  const account = await this.#table.first({ where: { email } });
  const isRight = await isPassword(password, account?.password_hash ?? noOne);

  return isRight ? account : undefined;
}
```

A session names its account, by a text that never changes such as its id, and holds values of your own, whose schema you
write:

```ts
/** What a session holds beside its account. */
export const SignedIn = z.object({ role: z.enum(['member', 'admin']) });

export type SignedIn = z.infer<typeof SignedIn>;
```

The controller receives `app.sessions(SignedIn)`, of the type `Sessions<SignedIn>`, in its constructor, and starts the
session with `start`:

```ts
/** Starts a session for the account of the credentials, 401 when they are wrong. */
async #start(credentials: SignInParams): Promise<Session<SignedIn>> {
  const account = await this.#service.signIn(credentials);

  if (account === undefined) {
    throw new Problem(401, 'Wrong email or password.');
  }

  return this.#sessions.start(String(account.id), { role: account.role });
}
```

The endpoint gives the token of the session to the client, once:

```ts
/** Gives the token of a session, once. */
export const TokenResponse = z.object({ token: z.string() });

export type TokenResponse = z.infer<typeof TokenResponse>;
```

```ts
/** Answers the token of a new session. */
readonly signIn = async ({ body }: Context<{ body: SignInParams }>): Promise<TokenResponse> => {
  const { token } = await this.#start(body);

  return { token };
};
```

> [!TIP]
> Limit how often a client may try a password: [Rate limiting](./rate-limiting#one-route) shows a limit for one route.

## Protecting routes

The `requireSession` method of a route, or of a [group](./routing#route-groups), only lets requests with a valid token
through:

```ts
route
  .group('/me')
  .requireSession(app.sessions(SignedIn))
  .routes((me) => [
    me.get('').summary('Show my account').returns(AccountResponse).handle(accounts.show),
    me.post('/renew').summary('Renew my token').returns(TokenResponse).handle(accounts.renew),
    me.delete('/session').summary('Sign out').handle(accounts.signOut),
  ]),
```

The client sends its token in the `Authorization` header:

```bash
curl http://localhost:8000/v1/me -H 'Authorization: Bearer <token>'
```

Without a valid token, the answer is `401` with `WWW-Authenticate: Bearer`; a wrong or expired token adds
`error="invalid_token"`.

### Reading the session

Behind `requireSession`, the handler receives the `session`, whose `account` is the one that it was started for:

```ts
/** Answers the account that is signed in. */
readonly show = ({ session }: Context<{ session: Session<SignedIn> }>): Promise<Account> =>
  this.#service.find(Number(session.account));
```

### Checking a role

The `values` of the session are what it was started with, typed by its schema. This handler only answers
administrators:

```ts
/** What each user spent, to an administrator. */
readonly show = ({ session }: Context<{ session: Session<SignedIn> }>): Promise<readonly Total[]> => {
  if (session.values.role !== 'admin') {
    throw new Problem(403, 'Admins only.');
  }

  return this.#orders.totalsPerUser(100);
};
```

## Rotating a session

`rotate` gives a session a new token. The old one stops working, so a token that leaked before is of no use. Do it when
a user confirms a password, before a sensitive action:

```ts
/** Gives the session a new token. */
readonly renew = async ({ session }: Context<{ session: Session<SignedIn> }>): Promise<TokenResponse> => {
  const { token } = await this.#sessions.rotate(session);

  return { token };
};
```

The session keeps what it was started with. When the role of an account changes, [end its sessions](#ending-a-session):
the next sign-in reads the new role. A token is rotated once. When two requests rotate it at the same moment, the second
one answers `401`.

## Ending a session

To log a user out, end the session. Its token stops working at once:

```ts
/** Ends the session. */
readonly signOut = ({ session }: Context<{ session: Session<SignedIn> }>): Promise<void> =>
  this.#sessions.end(session);
```

When the password of an account changes, or when the account is closed, end all of its sessions at once:

```ts
await this.#sessions.endAll(session.account);
```

## Cookies for browsers

For an API called by a browser page, set `SESSION_COOKIE=true` in `.env`. `requireSession` then also accepts the
`__Host-orbel_session` cookie, which the answer of the sign-in sets. The page needs the CSRF token of the session, so
the response gives it in place of the token:

```ts
/** Gives the CSRF token of a session, whose own token is in the cookie. */
export const BrowserResponse = z.object({ csrf: z.string() });

export type BrowserResponse = z.infer<typeof BrowserResponse>;
```

```ts
/** Sets the cookie of a new session, and answers its CSRF token. */
readonly signInBrowser = async ({ body }: Context<{ body: SignInParams }>): Promise<Reply<BrowserResponse>> => {
  const session = await this.#start(body);

  return new Reply(
    { csrf: session.csrfToken },
    { status: 200, headers: { 'Set-Cookie': this.#sessions.cookie(session) } },
  );
};
```

The cookie is `HttpOnly`, `Secure` and `SameSite=Lax`. When the user signs out, remove it from the browser:

```ts
/** Ends the session, and removes its cookie. */
readonly signOutBrowser = async ({ session }: Context<{ session: Session<SignedIn> }>): Promise<Reply<undefined>> => {
  await this.#sessions.end(session);

  return new Reply(undefined, { status: 204, headers: { 'Set-Cookie': this.#sessions.expiredCookie() } });
};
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

Then give the application its store, in `bootstrap/app.ts`:

```ts
/** What every domain shares: the store of the sessions, the middlewares and the limit of each client. */
export function createApp(config: Config): App {
  const app = new App(config);

  return app.sessionStore(new DatabaseSessions(app.database)).use(throttle({ requests: 60, seconds: 60 }));
}
```

An expired session opens nothing, but its row stays, even after `orbel cache prune`. Delete these rows once a day, from
a [command of your own](./command-line#writing-commands), with `new DatabaseSessions(app.database).deleteExpired()`. For
another store, write a class with the three methods of `SessionStore`: `get`, `set` and `delete`.

The [rate limits](./rate-limiting#several-servers) are still counted by each server, unless you give them a counter to
share.
