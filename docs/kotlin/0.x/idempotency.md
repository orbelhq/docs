# Idempotent requests

## Introduction

A client that loses the connection does not know whether its purchase was made. If it sends the request again, it may
buy twice. An idempotent route runs once: the client names its request with an `Idempotency-Key`, and each
request sent again with the same key gets the first answer. It follows a draft of the IETF.

## Creating the table

The answers are kept in your database, in a table that one of your migrations creates. One command writes it, in the SQL
of your database:

```bash
orbel make migration idempotency
orbel migrate
```

An API with an idempotent route does not start without this table.

## Making a route idempotent

Add `idempotent` to a `POST` or a `PATCH`. The other methods are idempotent by definition, so they refuse it:

```kotlin
post("/purchases") {
    summary = "Buy a product"
    requireSession(sessions)
    idempotent()
    handle(purchases::create)
}
```

The client makes a new key for each operation, such as a UUID, and keeps it to try the same operation again:

```bash
curl -X POST http://localhost:8000/v1/purchases \
  -H 'Authorization: Bearer <token>' \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: "8e03978e-40d5-43e8-bc93-6894a57f9324"' \
  -d '{"user_id": 1, "product_id": 1, "quantity": 2}'
```

The body names its user to keep this example short. In a real API, the purchase belongs to the account of the session,
never to a `user_id` that the client chose.

### The answers

| Request | Answer |
| --- | --- |
| The first one with a key | The answer of the controller |
| The same request, with the same key | The first answer again, with `Idempotent-Replayed: true`, and nothing runs |
| Without a key | `400` |
| The same key, while the first request still runs | `409`, with `Retry-After`, or the first answer when it comes in time |
| The same key, with another body | `422` |

The writes of the controller and the answer are stored in one transaction: both are kept, or neither is. An error or a
`5xx` keeps nothing, so the client may try again with the same key. If the server crashes in the middle, the key is free
again after 60 seconds. `idempotent(lease = 30.seconds)` sets another time.

### What the controller must not do

- Call no slow service: the transaction stays open while the controller runs. SQLite has one writer, so every other
  write waits for it: prefer PostgreSQL for an API with many idempotent requests.
- Answer no secret, such as a token: the answer is stored.

## Whose key it is

A key belongs to the account of [`requireSession`](./sessions), or else to the `Authorization` header of the client. If
you sign clients in another way, such as an API key, give `requireSession` an `Authenticator` of yours in place of the
sessions. The `account` that it finds names the client, so that a key never gives the answer of another client:

```kotlin
/** A program that signs its requests with an API key. */
data class Partner(
    override val account: String,
) : Identity

/** Finds the partner of an API key. */
class ApiKeys(
    private val partners: PartnerService,
) : Authenticator<Partner> {
    override val type = typeOf<Partner>()

    override suspend fun authenticate(request: Request): Partner {
        val name = partners.nameOf(request.headers["X-Api-Key"].orEmpty())
        return Partner(name ?: throw HttpProblem(401, "Send your key in X-Api-Key.", "WWW-Authenticate" to "ApiKey"))
    }
}
```

A handler behind `requireSession(ApiKeys(partners))` may then take a `Partner` as an argument.

> [!WARNING]
> On a route open to anyone, all the clients share the keys. Let them send random ones, and answer nothing private.

## How long an answer is kept

An answer is kept for one day. `IDEMPOTENCY_LIFETIME`, in `.env`, sets another time, in seconds:

```ini
IDEMPOTENCY_LIFETIME=3600
```

The expired answers are deleted with the [expired entries of the cache](./cache#deleting-the-expired-entries).
