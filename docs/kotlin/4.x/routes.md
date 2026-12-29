---
title: Declare a route
description: Open an address of your API in Kotlin, choose who may call it, and read a list.
---

# Declare a route

A route is one statement: the verb, the address, then the action or the reading. Orbel reads the request, checks it,
answers and documents it.

## The routes of a domain

Each domain has one file of routes:

```kotlin
// src/main/kotlin/orders/entrypoints/OrderRoutes.kt
fun Router.orderRoutes() {
    post<PlaceOrder>("/v1/orders", 201)
    get("/v1/orders", OrderQueries::listOrders)
    get("/v1/orders/{orderId}", OrderQueries::getOrder)
    post<CancelOrder>("/v1/orders/{orderId}/cancel")
    post<ShipOrder>("/v1/orders/{orderId}/ship").guard<TeamOnly>()
}
```

## Who may call it

A route is closed by default: the caller must be signed in. Open it to everyone with `.public()`, or keep it for some
people with a guard, on the route itself. A guard is a small piece of your project that says yes or no to the caller. Here,
`TeamOnly` only lets the team in: `orbel add auth` writes it, with the people who sign in.

| The caller | The answer |
| --- | --- |
| Is not signed in | 401 |
| Is refused by the guard | 403 |
| Sends a wrong field | 422, with each field named |
| Asks for what the rules refuse | 409 or 422, with the code of the refusal |
| Calls too often | 429 |

## Read without an action

Nothing changes when you read, so there is no action. The route names a method of the reader:

```kotlin
// src/main/kotlin/orders/application/OrderQueries.kt
@Serializable
class ListOrdersInput(
    val page: PageRequest,
    val status: OrderStatus? = null,
    @OneOf("placedAt", "-placedAt") val sort: String = "-placedAt",
)

interface OrderQueries {
    fun getOrder(caller: Caller, orderId: OrderId): OrderView

    fun listOrders(caller: Caller, input: ListOrdersInput): Page<OrderView>
}
```

A list comes page by page, with `limit` and `cursor` in the address.
