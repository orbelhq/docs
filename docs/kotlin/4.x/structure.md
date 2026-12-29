---
title: Read a project
description: Where each file of an Orbel project in Kotlin lives, and why.
---

# Read a project

Each file has one place and one name. You find it without searching, and so does an AI agent.

## The files

The first level shows the business. Here is one domain of a shop, the orders:

```text
build.gradle.kts
src/main/resources/db/migration/    the tables
src/main/kotlin/Main.kt      lists the domains
src/main/kotlin/orders/
  domain/                    Order.kt  OrderEvent.kt
                             OrderError.kt  OrderRepository.kt
  application/               PlaceOrder.kt  CancelOrder.kt
                             ProductGateway.kt  OrderQueries.kt
                             OrderView.kt
  infrastructure/            SqlOrderRepository.kt
                             SqlOrderQueries.kt
                             SqlProductGateway.kt
  entrypoints/               OrderRoutes.kt
src/test/kotlin/orders/domain/      OrderTest.kt
```

## The four layers

Inside a domain, the files are sorted by what they know:

| What it holds | Where |
| --- | --- |
| The business | `domain/` |
| What a user can do or see | `application/` |
| The database and the other services | `infrastructure/` |
| The routes, the listeners and the schedules | `entrypoints/` |

The business knows nothing of the web or of the database. It is what stays true for the company, even without a computer.
A layer that you do not need is not created.

## Two domains

A domain never opens the files of another, except to name one of its [guards](./routes.md) on a route. It has three ways to
talk to it:

| It needs to | It does |
| --- | --- |
| Show data of both | A reader joins the two tables |
| Know something before it decides | An action asks through a `Gateway` of its own domain |
| React to what happened | A [listener](./events.md) runs an action |

## Connect the domains

Kotlin shows its links in the code, so a project lists its domains itself:

```kotlin
// src/main/kotlin/Main.kt
fun main(args: Array<String>) = run(args, App::connect)

fun App.connect() {
    bind<OrderRepository, SqlOrderRepository>()
    bind<OrderQueries, SqlOrderQueries>()
    bind<ProductGateway, SqlProductGateway>()
    bind<UserRepository, SqlUserRepository>()
    bind<ReceiptRepository, SqlReceiptRepository>()
    bind<ReceiptQueries, SqlReceiptQueries>()
    bind<ReceiptGateway, HttpReceiptGateway>()

    route.orderRoutes()
    listen.receiptListeners()
    schedule.receiptSchedules()
}
```
