---
title: Declare a route
description: Open an address of your API in PHP, choose who may call it, and read a list.
---

# Declare a route

A route is one statement: the verb, the address, then the action or the reading. Orbel reads the request, checks it,
answers and documents it.

## The routes of a domain

Each domain has one file of routes:

```php
// src/Orders/EntryPoints/OrderRoutes.php
Route::post('/v1/orders', PlaceOrder::class, 201);
Route::get('/v1/orders', OrderQueries::class, 'listOrders');
Route::get('/v1/orders/{orderId}', OrderQueries::class, 'getOrder');
Route::post('/v1/orders/{orderId}/cancel', CancelOrder::class);
Route::post('/v1/orders/{orderId}/ship', ShipOrder::class)->guard(TeamOnly::class);
```

## Who may call it

A route is closed by default: the caller must be signed in. Open it to everyone with `->public()`, or keep it for some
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

```php
// src/Orders/Application/OrderQueries.php
interface OrderQueries
{
    public function getOrder(Caller $caller, OrderId $orderId): OrderView;

    /** @return Page<OrderView> */
    #[ListOf(OrderView::class)]
    public function listOrders(Caller $caller, ListOrdersInput $input): Page;
}
```

A list comes page by page, with `limit` and `cursor` in the address. Its input holds the filters and the order:

```php
// src/Orders/Application/ListOrdersInput.php
final class ListOrdersInput
{
    public PageRequest $page;
    public ?OrderStatus $status = null;
    #[OneOf('placedAt', '-placedAt')]
    public string $sort = '-placedAt';
}
```
