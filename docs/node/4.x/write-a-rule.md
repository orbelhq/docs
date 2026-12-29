---
title: Write a rule
description: Write a business rule as a sentence, then as code and as two tests, in Node.js.
---

# Write a rule

A rule starts as a sentence, in the words of your business. The code, two tests and the answer of the API then say the
same thing.

This page takes one example: a shipped order can no longer be cancelled.

## Write it in the code

The order refuses by itself, so no route and no action can go around the rule:

```ts
// src/orders/domain/order.ts
cancel(): void {
  if (this.#status === "shipped") throw new OrderAlreadyShipped();
  this.#status = "cancelled";
}
```

The refusal is a small class. Its name gives the code that the caller receives:

```ts
// src/orders/domain/order-error.ts
export class OrderAlreadyShipped extends Conflict {
  constructor() {
    super("The order is already shipped.");
  }
}
```

> [!NOTE]
> A refusal has a code, such as `order_already_shipped`, and a sentence. The applications that call your API compare the
> code, so it does not change.

## Prove it with two tests

A refusal has a test that accepts and a test that rejects. Both carry its name:

```ts
// test/orders/domain/order.test.ts
test("order_already_shipped accepts", () => {
  const order = place(line());
  order.cancel();
  assert.equal(order.status, "cancelled");
});

test("order_already_shipped rejects", () => {
  const order = place(line());
  order.ship();
  assert.throws(() => order.cancel(), OrderAlreadyShipped);
});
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
