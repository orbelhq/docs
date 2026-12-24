# Models and tables

## Introduction

A model is a `data class` that lists the fields of a record, with the rules that the record keeps by itself. A table
reads and writes those models in the SQL table that you name. The table stays inside the service of its domain: the
controllers and the other domains call the service, and never see the storage.

## Defining models

A model has a property per column, and an `id` of a class of its own:

```kotlin
import kotlinx.serialization.Serializable

@JvmInline
@Serializable
value class UserId(
    val value: Long,
)

/** What is stored of a user. The API shows it as a [UserResponse], its public contract. */
@Serializable
data class User(
    val email: String,
    val name: String,
    val isActive: Boolean = true,
    val id: UserId = UserId(0),
)
```

The column of `isActive` is `is_active`. A new row has the id `0`, and the database gives it another one. A property is a
text, a number, a boolean, an `enum class`, an `Instant` or a `Uuid`. It is nullable when its column accepts `NULL`. A
list or another `@Serializable` class is stored as JSON, in a text column.

A model never changes: `copy` gives the next version of it.

## Opening a table

The service of a domain opens the table of its model, with the class of the model and that of its id:

```kotlin
/** Reads and changes the users: every other domain goes through it. */
class UserService(
    app: OrbelApp,
) {
    private val table = app.table<User, UserId>("users", User::email)

    suspend fun find(id: UserId): User = table.find(id)
}
```

The first value names the SQL table, which a [migration](./database#migrations) creates. The others are its
[unique fields](#unique-fields).

## Reading and writing

Each method is a `suspend` function:

| Method | What it does |
| --- | --- |
| `find(id)` | Gives the model, or throws the error of a `404` |
| `findOrNull(id)` | Gives the model, or `null` |
| `first { User::email eq email }` | Gives the first model with these values, or `null` |
| `findMany(ids)` | Gives the models of these ids, in a `Map` by id, in one read |
| `paginate(page) { ... }` | Gives a [page](./responses#pagination) of models, filtered and sorted |
| `create(row)` | Stores a new row, and gives the model with its `id` |
| `update(id, check) { it.copy(...) }` | Changes the row in one step, see [Business rules](#business-rules) |
| `delete(id, check)` | Removes the row |

An unknown id answers `404` with `Nothing in users has the id 7.`, so your code has no check to write. The `check` of a
write serves [`If-Match`](./http#concurrent-changes-with-if-match), and may be left out.

## Business rules

A rule on what is stored is a method of the model. It gives the next version of the model, or throws a `Refusal` of
`com.orbelhq.orbel.domain`, which the client receives as a `409`:

```kotlin
/** A user is deactivated once: the API answers 409 to the second time. */
fun deactivated(): User {
    if (!isActive) throw Refusal("The user is already deactivated.")
    return copy(isActive = false)
}
```

The service applies it with `update`, which reads the row, runs the rule and writes the result in one step:

```kotlin
/** Deactivates a user in one step: of two requests at once, the second is refused. */
suspend fun deactivate(id: UserId): User = table.update(id) { it.deactivated() }
```

The row is held between the read and the write. So when two requests arrive at once, the second one sees what the first
one stored, and is refused.

> [!WARNING]
> Never `find` a row, then write what you computed from it: another request may have changed the row in between. Compute
> it in the block of `update`.

A rule may take arguments, such as a stock that must not go below zero:

```kotlin
// src/main/kotlin/products/Product.kt

/** Takes a quantity out of the stock, which never goes below zero. */
fun reserve(quantity: Int): Product {
    if (stock < quantity) throw Refusal("The stock is too low.")
    return copy(stock = stock - quantity)
}
```

```kotlin
// src/main/kotlin/products/ProductService.kt

/** Takes a quantity of the product out of its stock, in one step. */
suspend fun reserve(
    id: ProductId,
    quantity: Int,
): Product = table.update(id) { it.reserve(quantity) }
```

The block of `update` runs no query: it only reads the row that it receives. A rule that reads nothing but the model is
[tested](./testing#testing-a-business-rule) without HTTP nor a database.

## Ids that the domain gives

By default, the database gives an integer to each new row. A model whose id is a `Uuid` or a `String` gives its own, which
exists before the row is stored:

```kotlin
/** A row of the table `orders`. */
@Serializable
private data class OrderRow(
    val id: Uuid,
    val customer: String,
    val version: Long,
)
```

Its column is `id VARCHAR(36) PRIMARY KEY` in the migration. The service opens the table with this type, and gives the id
with the other values:

```kotlin
private val table = app.table<OrderRow, Uuid>("orders")
```

```kotlin
table.create(OrderRow(Uuid.random(), customer, version = 1))
```

Every method of the table takes it, and the route says `{id:uuid}`.

## Unique fields

Name a property that only one row may have when you open the table, as `User::email` above, and give its column a
`UNIQUE` constraint in the migration:

```sql
email VARCHAR(254) NOT NULL UNIQUE
```

A value already taken then answers `422` with the name of the field. The constraint decides between two requests that
send the same value at the same moment: one passes, the other receives the same `422`, or a `409` inside a
[transaction](./database#transactions).

## Related models

There is no relation to declare. A purchase belongs to a user through its `userId`. The service of the purchases lists
those of a user from its own table, with a [filter](./responses#filtering-and-sorting):

```kotlin
table.paginate(page) {
    Purchase::userId eqIfSent params.userId
    sort(params.sort)
}
```

For the other side, it asks the service of the users, `users.find(purchase.userId)`.

### Avoiding one read per row

To show the users of a whole page of purchases, read them all at once with `findMany`, instead of one read per purchase.
The table belongs to the users, so their service has a method that calls it:

```kotlin
// src/main/kotlin/users/UserService.kt

/** The users of these ids, by id. */
suspend fun findMany(ids: List<UserId>): Map<UserId, User> = table.findMany(ids)
```

The purchases then find each user by its id:

```kotlin
val buyers = users.findMany(purchases.map(Purchase::userId))

// the user of a purchase is buyers[purchase.userId]
```
