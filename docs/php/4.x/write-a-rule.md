---
title: Write a rule
description: Write a business rule as a sentence, then as code and as two tests, in PHP.
---

# Write a rule

A rule starts as a sentence, in the words of your business. The code, two tests and the answer of the API then say the
same thing.

This page takes one example: a shipped order can no longer be cancelled.

## Write it in the code

The order refuses by itself, so no route and no action can go around the rule:

```php
// src/Orders/Domain/Order.php
public function cancel(): void
{
    OrderAlreadyShipped::when($this->status === OrderStatus::Shipped);
    $this->status = OrderStatus::Cancelled;
}
```

The refusal is a small class. Its name gives the code that the caller receives:

```php
// src/Orders/Domain/Errors/OrderAlreadyShipped.php
final class OrderAlreadyShipped extends Conflict
{
    protected $message = 'The order is already shipped.';
}
```

> [!NOTE]
> A refusal has a code, such as `order_already_shipped`, and a sentence. The applications that call your API compare the
> code, so it does not change.

## Prove it with two tests

A refusal has a test that accepts and a test that rejects. Both carry its name:

```php
// tests/Orders/Domain/OrderTest.php
public function testOrderAlreadyShippedAccepts(): void
{
    $order = self::order(self::line());
    $order->cancel();
    self::assertSame(OrderStatus::Cancelled, $order->status);
}

public function testOrderAlreadyShippedRejects(): void
{
    $order = self::order(self::line());
    $order->ship();
    $this->expectException(OrderAlreadyShipped::class);
    $order->cancel();
}
```

## What the caller receives

The rule does not know the web. Orbel turns the refusal into an answer:

```json
{
  "type": "about:blank",
  "title": "Conflict",
  "status": 409,
  "code": "order_already_shipped",
  "detail": "The order is already shipped."
}
```

## Check

`orbel check` runs before you publish. It stops when a refusal has no test.

> [!WARNING]
> Do not turn a check off to make it pass. Correct the rule, or correct the code.
