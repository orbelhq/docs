# Idempotent requests

## Introduction

A client that loses the connection does not know whether its order was placed. If it sends the request again, it may
place the order twice. An idempotent route runs once: the client names its request with an `Idempotency-Key`, and each
request sent again with the same key gets the first answer.

> [!WARNING]
> This feature is experimental. It follows a draft of the IETF, so it may change in a minor version.

## Creating the table

The answers are kept in your database, in a table that one of your migrations creates. Write the file with
`orbel make migration create_idempotency_keys`, then fill it with this SQL:

```sql
CREATE TABLE idempotency_keys (
    id VARCHAR(64) PRIMARY KEY,
    fingerprint VARCHAR(64) NOT NULL,
    owner VARCHAR(32) NOT NULL,
    response TEXT NOT NULL,
    expires_at BIGINT NOT NULL
);
CREATE INDEX idempotency_keys_expires_at ON idempotency_keys (expires_at);
```

On MySQL, make `response` a `MEDIUMTEXT`: its `TEXT` ends at 64 KB. Apply the file with `orbel migrate`.

## Making a route idempotent

Add `idempotent` to a `POST` or a `PATCH`. The other methods are idempotent by definition, so they refuse it:

```php
Route::post('/orders', [OrderController::class, 'create'])
    ->summary('Place an order')
    ->returns(OrderResponse::class)
    ->requireSession()
    ->idempotent();
```

The client makes a new key for each operation, such as a UUID, and keeps it to try the same operation again:

```bash
curl -X POST http://localhost:8000/v1/orders \
  -H 'Authorization: Bearer <token>' \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: "8e03978e-40d5-43e8-bc93-6894a57f9324"' \
  -d '{"product_id": 1, "quantity": 2}'
```

### The answers

| Request | Answer |
| --- | --- |
| The first one with a key | The answer of the controller |
| The same request, with the same key | The first answer again, and nothing runs |
| Without a key | `400` |
| The same key, while the first request still runs | `409` |
| The same key, with another body | `422` |

The writes of the controller and the answer are stored in one transaction: both are kept, or neither is. An exception or a
`5xx` keeps nothing, so the client may try again with the same key.

### What the controller must not do

- Call no slow service: the transaction stays open while the controller runs.
- Answer no secret, such as a token: the answer is stored.

An idempotent route cannot be an [MCP tool](./mcp), as an agent sends no key.

## Whose key it is

A key belongs to the account of [`requireSession`](./sessions), or else to the `Authorization` header of the client. If a
middleware of yours signs clients in another way, name the client with `Orbel\Http\Actor`, so that a key never gives the
answer of another client:

```php
return $handler->handle($request->withAttribute(Actor::class, new Actor($client->id)));
```

> [!WARNING]
> On a route open to anyone, all the clients share the keys. Let them send random ones, and answer nothing private.

## How long an answer is kept

An answer is kept for one day. `IDEMPOTENCY_LIFETIME`, in `.env`, sets another time, in seconds:

```dotenv
IDEMPOTENCY_LIFETIME=3600
```

The expired answers are deleted with the [expired entries of the cache](./cache#deleting-the-expired-entries).
