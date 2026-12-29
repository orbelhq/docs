---
title: Events and schedules
description: Run an action after something happened, or at a fixed time, in Kotlin.
---

# Events and schedules

Some work follows another: a receipt after an order. Some work waits for its hour: an archive every night. Both are
ordinary [actions](./actions.md), started by one line. Before the first one, `orbel add jobs` writes the table that they need.

## After an event

An event is a fact in the past, such as `OrderPlaced`. A listener names the action that follows:

```kotlin
// src/main/kotlin/receipts/entrypoints/ReceiptListeners.kt
fun Listeners.receiptListeners() {
    to<WriteReceipt>("OrderPlaced")
    to<SendReceipt>("ReceiptWritten").outsideTransaction()
}
```

The event is saved with the order, in the same transaction. If the order is not saved, there is no receipt to write.

A call to another service, such as sending the receipt, is marked with `.outsideTransaction()`: the database does not wait for the
answer of someone else.

## At a fixed time

A schedule names the hour, the action, and the list it goes through:

```kotlin
// src/main/kotlin/receipts/entrypoints/ReceiptSchedules.kt
fun Schedules.receiptSchedules() {
    daily<ArchiveReceipt>("03:00").each(ReceiptQueries::listOldReceipts)
}
```

## When it fails

Orbel tries again, more and more slowly, for about a day and a half. `orbel jobs` shows what waits, what is planned and
what was put aside.
