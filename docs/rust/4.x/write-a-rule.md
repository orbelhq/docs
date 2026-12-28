---
title: Write a rule
description: Write a business rule as a sentence, then as code and as two tests, in Rust.
---

# Write a rule

A rule starts as a sentence, in the words of your business. The code, two tests and the answer of the API then say the
same thing.

This page takes one example: a shipped order can no longer be cancelled.

## Write it in the code

The order refuses by itself, so no route and no action can go around the rule:

```rust
// src/orders/domain/order.rs
pub fn cancel(&mut self) -> Result<(), OrderError> {
    if self.status == OrderStatus::Shipped {
        return Err(OrderError::AlreadyShipped);
    }
    self.status = OrderStatus::Cancelled;

    Ok(())
}
```

> [!NOTE]
> A refusal has a code, such as `order_already_shipped`, and a sentence. The applications that call your API compare the
> code, so it does not change.

## Prove it with two tests

A refusal has a test that accepts and a test that rejects. Both carry its name:

```rust
// src/orders/domain/order.rs, in `mod tests`
#[test]
fn order_already_shipped_accepts() {
    assert!(placed().cancel().is_ok());
}

#[test]
fn order_already_shipped_rejects() {
    let mut order = placed();
    order.ship().expect("a shipped order");
    assert!(matches!(order.cancel(), Err(OrderError::AlreadyShipped)));
}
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
