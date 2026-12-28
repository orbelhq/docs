---
title: Write a rule
description: Write a business rule as a sentence, then as code and as two tests, in Go.
---

# Write a rule

A rule starts as a sentence, in the words of your business. The code, two tests and the answer of the API then say the
same thing.

This page takes one example: a shipped order can no longer be cancelled.

## Write it in the code

The order refuses by itself, so no route and no action can go around the rule:

```go
// internal/order/order.go
// Cancel refuses a shipped order.
func (o *Order) Cancel() error {
	if o.status == StatusShipped {
		return ErrAlreadyShipped
	}
	o.status = StatusCancelled

	return nil
}
```

> [!NOTE]
> A refusal has a code, such as `order_already_shipped`, and a sentence. The applications that call your API compare the
> code, so it does not change.

## Prove it with two tests

A refusal has a test that accepts and a test that rejects. Both carry its name:

```go
// internal/order/order_test.go
func TestOrderAlreadyShippedAccepts(t *testing.T) {
	placed := newOrder(t)
	if err := placed.Cancel(); err != nil {
		t.Fatal(err)
	}
}

func TestOrderAlreadyShippedRejects(t *testing.T) {
	placed := newOrder(t)
	if err := placed.Ship(); err != nil {
		t.Fatal(err)
	}
	if err := placed.Cancel(); !errors.Is(err, order.ErrAlreadyShipped) {
		t.Errorf("got %v, want %v", err, order.ErrAlreadyShipped)
	}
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
