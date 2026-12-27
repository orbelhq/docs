# Domains in layers

## Introduction

Most domains are [flat](./structure#the-role-of-each-file): a service, a table and a few rules. In some domains, the
rules weigh more than the storage, such as an order with its lines, its states and its refusals. Such a domain may be
written in four layers, so that its rules know neither the database nor HTTP.

This page follows the domain `orders` of the [example of the
skeleton](https://github.com/orbelhq/kotlin/tree/0.x/examples/layered), which holds the whole code and its tests. To start
one of your own, a command writes the four layers, the table and the tests:

```bash
orbel make domain Order customer:string --layered
```

## The four folders

The domain is still one folder of `src/main/kotlin/`, with a folder for each layer:

```text
src/main/kotlin/orders/
├── domain/                 the order, its values, its errors and its ports
├── application/            the use cases, one class each
├── infrastructure/         the adapters of the ports: SQL, the clients of other APIs
├── interfaces/             the routes, the controller, the params and the responses
└── OrderModule.kt          ties them together
```

`orbel check` holds each folder to its role:

| Folder | May use |
| --- | --- |
| `domain` | Its own files, Kotlin, `java.time`, `java.math` and `java.util` |
| `application` | `domain`, the same Kotlin, and `kotlinx.coroutines` |
| `infrastructure` | Everything but `interfaces` |
| `interfaces` | Everything but `infrastructure`, SQL and `OrbelApp` |

## The domain

The model is a `data class` that keeps its rules by itself. An order never changes: a rule gives the next version of it,
or throws:

```kotlin
/** An order and its rules. It never changes: a rule gives the next version of it, or throws an [OrderError]. */
data class Order(
    val id: OrderId,
    val customer: String,
    val lines: List<OrderLine>,
    val status: OrderStatus = OrderStatus.PLACED,
    val version: Long = 1,
) {
    init {
        require(lines.isNotEmpty()) { "An order has a line or more." }
    }

    /** What the customer pays. */
    val total: Money get() = lines.map(OrderLine::total).reduce(Money::plus)

    /** This order, when its version is still the one that a client read. `null` accepts any version. */
    fun unchangedSince(read: Long?): Order = if (read == null || read == version) this else throw OrderChanged()

    /** An order is paid once, and never after it was cancelled. */
    fun pay(): Order = close(OrderStatus.PAID)

    /** An order is cancelled until it is paid. */
    fun cancel(): Order = close(OrderStatus.CANCELLED)

    private fun close(next: OrderStatus): Order {
        if (status != OrderStatus.PLACED) throw OrderClosed(status)
        return copy(status = next, version = version + 1)
    }
}
```

Its errors are plain Kotlin exceptions, which name no status. They share one `sealed class`, so the compiler knows them
all:

```kotlin
/** What the domain refuses. */
sealed class OrderError(
    message: String,
) : Exception(message)

class OrderNotFound : OrderError("No order has this id.")

/** The order was paid or cancelled: it changes no more. */
class OrderClosed(
    status: OrderStatus,
) : OrderError("The order is already ${status.name.lowercase()}.")

/** The order is no longer the one that the client read. */
class OrderChanged : OrderError("The order changed since you read it: read it again.")
```

What it needs from outside is a port, an interface in its own words:

```kotlin
/** Where the orders are kept: a port, that `infrastructure/` implements. */
interface Orders {
    /** Throws an [OrderNotFound] when none has the id. */
    suspend fun find(id: OrderId): Order

    suspend fun add(order: Order)

    /**
     * Applies a rule to the stored order in one step, and gives what it became: of two calls at once, the second reads
     * what the first stored. Throws as [find] and the rule do.
     */
    suspend fun change(
        id: OrderId,
        rule: (Order) -> Order,
    ): Order
}
```

There is nothing to configure: `orbel check` refuses Orbel, SQL, a file or HTTP in a folder `domain`.

## The use cases

A use case is a class with one method, `run`. It receives the port, never the adapter:

```kotlin
/** Pays an order, unless it changed since the version that the client read. */
class PayOrder(
    private val orders: Orders,
) {
    suspend fun run(
        id: OrderId,
        read: Long?,
    ): Order = orders.change(id) { it.unchangedSince(read).pay() }
}
```

## The infrastructure

The adapter keeps the orders in a [table](./tables#ids-that-the-domain-gives), whose rows have a class of their own,
`OrderRow`. It turns a row into an `Order`, and an unknown id into the error of the domain:

```kotlin
/** The orders in the SQL database of the API. */
class SqlOrders(
    app: OrbelApp,
) : Orders {
    private val table = app.table<OrderRow, Uuid>("orders")

    override suspend fun find(id: OrderId): Order {
        val row = table.findOrNull(id.value) ?: throw OrderNotFound()
        return row.toOrder()
    }

    override suspend fun add(order: Order) {
        table.create(order.toRow())
    }

    override suspend fun change(
        id: OrderId,
        rule: (Order) -> Order,
    ): Order =
        when (val changed = table.change<Nothing>(id.value) { Changed.To(rule(it.toOrder()).toRow()) }) {
            is Changed.To -> changed.row.toOrder()
            else -> throw OrderNotFound()
        }
}
```

`change` is the `update` of a table that answers instead of throwing: `Changed.To` with the new row, `Changed.Missing`
for an unknown id, or `Changed.Refused` with an error that the rule gives. The row is held between the read and the
write, so of two changes at once, the second one sees what the first one stored.

## The interfaces

The controller calls the use cases, and reads the version that the client saw from
[`If-Match`](./http#a-version-of-your-own):

```kotlin
/** Pays an order, once: the second time answers 409. */
suspend fun pay(
    id: Uuid,
    precondition: Precondition,
): OrderResponse = useCases.pay.run(OrderId(id), precondition.expectedVersion()).toResponse()
```

`expectedVersion` gives `null` for `If-Match: *`, which takes any version. The response names the version of the order in
its `ETag`: its class is [`Versioned`](./responses#the-version-of-a-resource).

A constructor takes three values at most, so the use cases travel together in a `data class`:

```kotlin
/** The use cases that the routes of the orders call. */
data class OrderUseCases(
    val place: PlaceOrder,
    val show: ShowOrder,
    val pay: PayOrder,
    val cancel: CancelOrder,
)
```

## The module

`OrderModule.kt` binds each port to its adapter, says how each error of the domain is answered, and gives the routes:

```kotlin
/** The orders: gives the errors of the domain a status, binds its port to its adapter, and declares its routes. */
fun orderModule(app: OrbelApp): Routes {
    app.problems<OrderError> { error ->
        when (error) {
            is OrderNotFound -> ProblemType(404)
            is OrderClosed -> ProblemType(409, "The order is closed")
            is OrderChanged -> ProblemType(412)
        }
    }
    val orders = SqlOrders(app)
    val useCases = OrderUseCases(PlaceOrder(orders), ShowOrder(orders), PayOrder(orders), CancelOrder(orders))
    return orderRoutes(OrderController(useCases))
}
```

An error that you add later without a status does not compile. `bootstrap/Routes.kt` lists the module in a version,
beside the flat domains:

```kotlin
app.version(1, userRoutes(app), orderModule(app))
```

## Calling another domain

A domain in layers reaches another one behind a port of its own. The adapter, in `infrastructure`, calls the service of
the other domain, which `OrderModule.kt` gives it. `orbel check` refuses two domains that use each other.

When another domain calls this one, `OrderService.kt` stands beside `OrderModule.kt`, with the use cases that the others
may call.

## Testing the rules

The rules need neither a request nor a database, so their tests build an order and call it, in `tests/unit`:

```kotlin
class OrderTest {
    private val lines = listOf(OrderLine("Lamp", 2, Money(3550)), OrderLine("Desk", 1, Money(12_000)))

    private val order = Order(OrderId(Uuid.random()), "Ada", lines)

    @Test
    fun `changes no more once it is closed`() {
        assertEquals("The order is already paid.", assertFailsWith<OrderClosed> { order.pay().cancel() }.message)
        assertEquals("The order is already cancelled.", assertFailsWith<OrderClosed> { order.cancel().pay() }.message)
    }
}
```
