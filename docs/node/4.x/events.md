---
title: Events and schedules
description: Run an action after something happened, or at a fixed time, in Node.js.
---

# Events and schedules

Some work follows another: a receipt after an order. Some work waits for its hour: an archive every night. Both are
ordinary [actions](./actions.md), started by one line. Before the first one, `orbel add jobs` writes the table that they need.

## After an event

An event is a fact in the past, such as `OrderPlaced`. A listener names the action that follows:

```ts
// src/receipts/entry-points/receipt-listeners.ts
export function receiptListeners(listen: Listeners, receipts: ReceiptRepository, gateway: ReceiptGateway): void {
  listen.to("OrderPlaced", new WriteReceipt(receipts));
  listen.to("ReceiptWritten", new SendReceipt(receipts, gateway)).outsideTransaction();
}
```

The event is saved with the order, in the same transaction. If the order is not saved, there is no receipt to write.

A call to another service, such as sending the receipt, is marked with `.outsideTransaction()`: the database does not wait for the
answer of someone else.

## At a fixed time

A schedule names the hour, the action, and the list it goes through:

```ts
// src/receipts/entry-points/receipt-schedules.ts
export function receiptSchedules(schedule: Schedules, receipts: ReceiptRepository, queries: ReceiptQueries): void {
  schedule.daily("03:00", new ArchiveReceipt(receipts)).each(receiptQueries, queries, "listOldReceipts");
}
```

## When it fails

Orbel tries again, more and more slowly, for about a day and a half. `orbel jobs` shows what waits, what is planned and
what was put aside.
