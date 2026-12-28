---
title: Declare a route
description: Open an address of your API in Go, choose who may call it, and read a list.
---

# Declare a route

A route is one statement: the verb, the address, then the action or the reading. Orbel reads the request, checks it,
answers and documents it.

## The routes of a domain

Each domain has one file of routes:

```go
// internal/order/orderhttp/routes.go
// Routes gives the addresses of the orders.
func Routes(
	route *kernel.Router,
	orders order.Repository,
	products orderapp.ProductGateway,
	queries orderapp.Queries,
) {
	route.Post("/v1/orders", orderapp.PlaceOrder{Orders: orders, Products: products}, http.StatusCreated)
	route.Get("/v1/orders", queries.ListOrders)
	route.Get("/v1/orders/{orderId}", queries.GetOrder)
	route.Post("/v1/orders/{orderId}/cancel", orderapp.CancelOrder{Orders: orders})
	route.Post("/v1/orders/{orderId}/ship", orderapp.ShipOrder{Orders: orders}).Role("team")
}
```

## Who may call it

A route is closed by default: the caller must be signed in. Open it to everyone, or keep it for a role with `.Role("team")`, on
the route itself.

| The caller | The answer |
| --- | --- |
| Is not signed in | 401 |
| Has not the role | 403 |
| Sends a wrong field | 422, with each field named |
| Asks for what the rules refuse | 409 or 422, with the code of the refusal |
| Calls too often | 429 |

## Read without an action

Nothing changes when you read, so there is no action. The route names a method of the reader:

```go
// internal/order/orderapp/queries.go
// ListOrdersInput is what the caller can filter.
type ListOrdersInput struct {
	kernel.Paging
	Status *order.Status `json:"status"`
	Sort   string        `json:"sort" oneOf:"placedAt,-placedAt" default:"-placedAt"`
}

// Queries reads the orders.
type Queries interface {
	GetOrder(ctx context.Context, caller kernel.Caller, id order.ID) (OrderView, error)
	ListOrders(ctx context.Context, caller kernel.Caller, input ListOrdersInput) (kernel.Page[OrderView], error)
}
```

A list comes page by page, with `limit` and `cursor` in the address.
