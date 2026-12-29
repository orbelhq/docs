---
title: Declare a route
description: Open an address of your API in Node.js, choose who may call it, and read a list.
---

# Declare a route

A route is one statement: the verb, the address, then the action or the reading. Orbel reads the request, checks it,
answers and documents it.

## The routes of a domain

Each domain has one file of routes:

```ts
// src/orders/entry-points/order-routes.ts
export function orderRoutes(
  route: Router,
  orders: OrderRepository,
  products: ProductGateway,
  queries: OrderQueries,
  teamOnly: Guard,
): void {
  route.post("/v1/orders", new PlaceOrder(orders, products), 201);
  route.get("/v1/orders", orderQueries, queries, "listOrders");
  route.get("/v1/orders/{orderId}", orderQueries, queries, "getOrder");
  route.post("/v1/orders/{orderId}/cancel", new CancelOrder(orders));
  route.post("/v1/orders/{orderId}/ship", new ShipOrder(orders)).guard(teamOnly);
}
```

## Who may call it

A route is closed by default: the caller must be signed in. Open it to everyone with `.public()`, or keep it for some
people with a guard, on the route itself. A guard is a small piece of your project that says yes or no to the caller. Here,
`TeamOnly` only lets the team in: `orbel add auth` writes it, with the people who sign in.

| The caller | The answer |
| --- | --- |
| Is not signed in | 401 |
| Is refused by the guard | 403 |
| Sends a wrong field | 422, with each field named |
| Asks for what the rules refuse | 409 or 422, with the code of the refusal |
| Calls too often | 429 |

## Read without an action

Nothing changes when you read, so there is no action. The route names a method of the reader:

```ts
// src/orders/application/order-queries.ts
export const listOrdersInput = input({
  page: pageRequest,
  status: optional(orderStatus),
  sort: oneOf(["placedAt", "-placedAt"], "-placedAt"),
});

export const orderQueries = {
  getOrder: read(orderId, orderView),
  listOrders: read(listOrdersInput, page(orderView)),
};
export type OrderQueries = QueriesOf<typeof orderQueries>;
```

A list comes page by page, with `limit` and `cursor` in the address.
