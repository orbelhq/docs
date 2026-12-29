---
title: Events and schedules
description: Run an action after something happened, or at a fixed time, in Go.
---

# Events and schedules

Some work follows another: a receipt after an order. Some work waits for its hour: an archive every night. Both are
ordinary [actions](./actions.md), started by one line. Before the first one, `orbel add jobs` writes the table that they need.

## After an event

An event is a fact in the past, such as `OrderPlaced`. A listener names the action that follows:

```go
// internal/receipt/receiptentrypoints/listeners.go
// Listeners says what happens after an event.
func Listeners(listen *kernel.Listeners, receipts receipt.Repository, gateway receiptapp.ReceiptGateway) {
	listen.To("OrderPlaced", receiptapp.WriteReceipt{Receipts: receipts})
	listen.To("ReceiptWritten", receiptapp.SendReceipt{Receipts: receipts, Gateway: gateway}).OutsideTransaction()
}
```

The event is saved with the order, in the same transaction. If the order is not saved, there is no receipt to write.

A call to another service, such as sending the receipt, is marked with `.OutsideTransaction()`: the database does not wait for the
answer of someone else.

## At a fixed time

A schedule names the hour, the action, and the list it goes through:

```go
// internal/receipt/receiptentrypoints/schedules.go
// Schedules says what happens at a fixed time.
func Schedules(schedule *kernel.Schedules, receipts receipt.Repository, queries receiptapp.Queries) {
	schedule.Daily("03:00", receiptapp.ArchiveReceipt{Receipts: receipts}).Each(queries.ListOldReceipts)
}
```

## When it fails

Orbel tries again, more and more slowly, for about a day and a half. `orbel jobs` shows what waits, what is planned and
what was put aside.
