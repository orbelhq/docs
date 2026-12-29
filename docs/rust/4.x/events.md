---
title: Events and schedules
description: Run an action after something happened, or at a fixed time, in Rust.
---

# Events and schedules

Some work follows another: a receipt after an order. Some work waits for its hour: an archive every night. Both are
ordinary [actions](./actions.md), started by one line. Before the first one, `orbel add jobs` writes the table that they need.

## After an event

An event is a fact in the past, such as `OrderPlaced`. A listener names the action that follows:

```rust
// src/receipts/entry_points/listeners.rs
pub fn listeners<R: ReceiptRepository, G: ReceiptGateway>(listen: &mut Listeners, receipts: &R, gateway: &G) {
    listen.to("OrderPlaced", WriteReceipt(receipts.clone()));
    listen.to("ReceiptWritten", SendReceipt(receipts.clone(), gateway.clone())).outside_transaction();
}
```

The event is saved with the order, in the same transaction. If the order is not saved, there is no receipt to write.

A call to another service, such as sending the receipt, is marked with `.outside_transaction()`: the database does not wait for the
answer of someone else.

## At a fixed time

A schedule names the hour, the action, and the list it goes through:

```rust
// src/receipts/entry_points/schedules.rs
pub fn schedules<R: ReceiptRepository, Q: ReceiptQueries>(schedule: &mut Schedules, receipts: &R, queries: &Q) {
    schedule.daily("03:00", ArchiveReceipt(receipts.clone())).each(queries, Q::list_old_receipts);
}
```

## When it fails

Orbel tries again, more and more slowly, for about a day and a half. `orbel jobs` shows what waits, what is planned and
what was put aside.
