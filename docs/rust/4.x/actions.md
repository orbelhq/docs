---
title: Write an action
description: What a user can do, written as an action in Rust that finds, acts and saves.
---

# Write an action

An action is what a user can do: place an order, cancel it, ship it. It reads like a short script: find, act, save.

## The action

It has one method, `run`. The first thing it receives is the caller, who also gives the time:

```rust
// src/orders/application/place_order.rs
#[derive(Input)]
pub struct PlaceOrderInput {
    #[length(1, 100)]
    pub lines: Vec<WantedLine>,
}

pub struct PlaceOrder<R, G>(pub R, pub G);

impl<R: OrderRepository, G: ProductGateway> Action<PlaceOrderInput> for PlaceOrder<R, G> {
    type Output = OrderView;

    async fn run(&self, caller: Caller, input: PlaceOrderInput) -> Result<OrderView> {
        let Self(orders, products) = self;
        let known = products.list_products(&input.lines).await?;
        let order = Order::place(OrderId::create(), caller.id, &input.lines, &known, caller.now)?;
        orders.save(&order).await?;

        Ok(OrderView::from(&order))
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
| A required field | `note: String` |
| An optional field | `note: Option<String>` |
| A length | `#[length(1, 200)]` |
| A choice | `#[one_of("a", "b")]` |

## What it shows

The view is what the caller sees. A field that is not in the view is never shown:

```rust
// src/orders/application/order_view.rs
#[derive(View)]
pub struct OrderView {
    pub id: OrderId,
    pub customer_id: UserId,
    pub status: OrderStatus,
    pub lines: Vec<OrderLine>,
    pub total: Money,
    pub placed_at: SystemTime,
}

impl From<&Order> for OrderView {
    fn from(order: &Order) -> Self {
        Self {
            id: order.id().clone(),
            customer_id: order.customer_id().clone(),
            status: order.status(),
            lines: order.lines().to_vec(),
            total: order.total().clone(),
            placed_at: order.placed_at(),
        }
    }
}
```

## One change at a time

An action changes one thing, in one transaction. If anything fails, nothing is saved. What must happen next follows with an
[event](./events.md).
