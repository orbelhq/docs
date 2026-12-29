---
title: Declare a route
description: Open an address of your API in Rust, choose who may call it, and read a list.
---

# Declare a route

A route is one statement: the verb, the address, then the action or the reading. Orbel reads the request, checks it,
answers and documents it.

## The routes of a domain

Each domain has one file of routes:

```rust
// src/orders/entry_points/routes.rs
pub fn routes<R: OrderRepository, G: ProductGateway, Q: OrderQueries, T: Guard>(
    route: &mut Router,
    orders: &R,
    products: &G,
    queries: &Q,
    team_only: T,
) {
    route.post("/v1/orders", PlaceOrder(orders.clone(), products.clone())).status(StatusCode::CREATED);
    route.get("/v1/orders", queries, Q::list_orders);
    route.get("/v1/orders/{orderId}", queries, Q::get_order);
    route.post("/v1/orders/{orderId}/cancel", CancelOrder(orders.clone()));
    route.post("/v1/orders/{orderId}/ship", ShipOrder(orders.clone())).guard(team_only);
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

```rust
// src/orders/application/queries.rs
#[derive(Input)]
pub struct ListOrdersInput {
    pub page: PageRequest,
    pub status: Option<OrderStatus>,
    #[one_of("placedAt", "-placedAt")]
    #[default("-placedAt")]
    pub sort: String,
}

pub trait OrderQueries: Clone + Send + Sync + 'static {
    fn get_order(&self, caller: Caller, id: OrderId) -> impl Future<Output = Result<OrderView>> + Send;

    fn list_orders(
        &self,
        caller: Caller,
        input: ListOrdersInput,
    ) -> impl Future<Output = Result<Page<OrderView>>> + Send;
}
```

A list comes page by page, with `limit` and `cursor` in the address.
