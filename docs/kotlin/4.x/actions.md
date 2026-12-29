---
title: Write an action
description: What a user can do, written as an action in Kotlin that finds, acts and saves.
---

# Write an action

An action is what a user can do: place an order, cancel it, ship it. It reads like a short script: find, act, save.

## The action

It has one method, `run`. The first thing it receives is the caller, who also gives the time:

```kotlin
// src/main/kotlin/orders/application/PlaceOrder.kt
@Serializable
class PlaceOrderInput(val lines: List<WantedLine>)

class PlaceOrder(private val orders: OrderRepository, private val products: ProductGateway) {
    fun run(caller: Caller, input: PlaceOrderInput): OrderView {
        val known = products.listProducts(input.lines.map { it.productId })
        val order = Order.place(OrderId.new(), CustomerId(caller.id), input.lines, known, caller.now)
        orders.save(order)

        return OrderView(order)
    }
}
```

The action decides nothing. It asks the order, and the order applies its [rules](./write-a-rule.md).

## What it receives

The caller sends the lines of the order, and nothing else. The input is written next to the action, as you see above.

Orbel checks the input before the action runs. A missing field, an unknown field or a wrong type is refused, and the answer
names each one.

| You want | You write |
| --- | --- |
| A required field | `val note: String` |
| An optional field | `val note: String? = null` |
| A length | `@Length(1, 200)` |
| A choice | `@OneOf("a", "b")` |

## What it shows

The view is what the caller sees. A field that is not in the view is never shown:

```kotlin
// src/main/kotlin/orders/application/OrderView.kt
@Serializable
data class OrderView(
    val id: OrderId,
    val customerId: CustomerId,
    val status: OrderStatus,
    val lines: List<OrderLine>,
    val total: Money,
    val placedAt: Instant,
) {
    constructor(order: Order) : this(order.id, order.customerId, order.status, order.lines, order.total, order.placedAt)
}
```

## One change at a time

An action changes one thing, in one transaction. If anything fails, nothing is saved. What must happen next follows with an
[event](./events.md).
