---
title: Write an action
description: What a user can do, written as an action in Go that finds, acts and saves.
---

# Write an action

An action is what a user can do: place an order, cancel it, ship it. It reads like a short script: find, act, save.

## The action

It has one method, `Run`. The first thing it receives is the caller, who also gives the time:

```go
// internal/order/orderapp/place.go
// PlaceOrderInput is what the caller sends.
type PlaceOrderInput struct {
	Lines []order.WantedLine `json:"lines"`
}

// PlaceOrder places an order for the caller.
type PlaceOrder struct {
	Orders   order.Repository
	Products ProductGateway
}

// Run places an order for the caller.
func (a PlaceOrder) Run(
	ctx context.Context,
	caller kernel.Caller,
	input PlaceOrderInput,
) (OrderView, error) {
	products, err := a.Products.ListProducts(ctx, input.Lines)
	if err != nil {
		return OrderView{}, err
	}

	placed, err := order.Place(order.NewID(), order.CustomerID(caller.ID), input.Lines, products, caller.Now)
	if err != nil {
		return OrderView{}, err
	}

	return viewOf(placed), a.Orders.Save(ctx, placed)
}
```

The action decides nothing. It asks the order, and the order applies its [rules](./write-a-rule.md).

## What it receives

The caller sends the lines of the order, and nothing else. The input is written next to the action, as you see above.

Orbel checks the input before the action runs. A missing field, an unknown field or a wrong type is refused, and the answer
names each one.

| You want | You write |
| --- | --- |
| A required field | `Note string` |
| An optional field | `Note *string` |
| A length | `length:"1,200"` |
| A choice | `oneOf:"a,b"` |

## What it shows

The view is what the caller sees. A field that is not in the view is never shown:

```go
// internal/order/orderapp/view.go
// OrderView is what a customer sees of an order.
type OrderView struct {
	ID         order.ID         `json:"id"`
	CustomerID order.CustomerID `json:"customerId"`
	Status     order.Status     `json:"status"`
	Lines      []order.Line     `json:"lines"`
	Total      order.Money      `json:"total"`
	PlacedAt   time.Time        `json:"placedAt"`
}

func viewOf(shown *order.Order) OrderView {
	return OrderView{
		ID:         shown.ID(),
		CustomerID: shown.CustomerID(),
		Status:     shown.Status(),
		Lines:      shown.Lines(),
		Total:      shown.Total(),
		PlacedAt:   shown.PlacedAt(),
	}
}
```

## One change at a time

An action changes one thing, in one transaction. If anything fails, nothing is saved. What must happen next follows with an
[event](./events.md).
