---
title: Write an action
description: What a user can do, written as an action in Node.js that finds, acts and saves.
---

# Write an action

An action is what a user can do: place an order, cancel it, ship it. It reads like a short script: find, act, save.

## The action

It has one method, `run`. The first thing it receives is the caller, who also gives the time:

```ts
// src/orders/application/place-order.ts
export const placeOrderInput = input({ lines: list(wantedLine, 1, 100) });
export type PlaceOrderInput = ValueOf<typeof placeOrderInput>;

export class PlaceOrder {
  readonly input = placeOrderInput;
  readonly view = orderView;
  readonly #orders: OrderRepository;
  readonly #products: ProductGateway;

  constructor(orders: OrderRepository, products: ProductGateway) {
    this.#orders = orders;
    this.#products = products;
  }

  async run(caller: Caller, input: PlaceOrderInput): Promise<OrderView> {
    const products = await this.#products.listProducts(input.lines.map((line) => line.productId));
    const order = Order.place(orderId.new(), caller.id, input.lines, products, caller.now);
    await this.#orders.save(order);

    return orderView.of(order);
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
| A required field | `note: text()` |
| An optional field | `note: optional(text())` |
| A length | `text(1, 200)` |
| A choice | `oneOf(["a", "b"], "a")` |

## What it shows

The view is what the caller sees. A field that is not in the view is never shown:

```ts
// src/orders/application/order-view.ts
export const orderView = view({
  id: orderId,
  customerId: userId,
  status: orderStatus,
  lines: list(orderLine),
  total: money,
  placedAt: time(),
});
export type OrderView = ValueOf<typeof orderView>;
```

## One change at a time

An action changes one thing, in one transaction. If anything fails, nothing is saved. What must happen next follows with an
[event](./events.md).
