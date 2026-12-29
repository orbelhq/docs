---
title: Write a rule
description: Write a business rule as a sentence, then as code and as two tests, in Kotlin.
---

# Write a rule

A rule starts as a sentence, in the words of your business. The code, two tests and the answer of the API then say the
same thing.

This page takes one example: a shipped order can no longer be cancelled.

## Write it in the code

The order refuses by itself, so no route and no action can go around the rule:

```kotlin
// src/main/kotlin/orders/domain/Order.kt
fun cancel() {
    if (status == OrderStatus.SHIPPED) throw OrderAlreadyShipped()
    status = OrderStatus.CANCELLED
}
```

The refusal is a small class. Its name gives the code that the caller receives:

```kotlin
// src/main/kotlin/orders/domain/OrderError.kt
class OrderAlreadyShipped : Conflict("The order is already shipped.")
```

> [!NOTE]
> A refusal has a code, such as `order_already_shipped`, and a sentence. The applications that call your API compare the
> code, so it does not change.

## Prove it with two tests

A refusal has a test that accepts and a test that rejects. Both carry its name:

```kotlin
// src/test/kotlin/orders/domain/OrderTest.kt
@Test
fun `order_already_shipped accepts`() =
    assertEquals(OrderStatus.CANCELLED, place(line()).apply { cancel() }.status)

@Test
fun `order_already_shipped rejects`() {
    val order = place(line()).apply { ship() }
    assertFailsWith<OrderAlreadyShipped> { order.cancel() }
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
