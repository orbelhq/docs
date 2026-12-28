---
title: Write an action
description: What a user can do, written as an action in PHP that finds, acts and saves.
---

# Write an action

An action is what a user can do: place an order, cancel it, ship it. It reads like a short script: find, act, save.

## The action

It has one method, `run`. The first thing it receives is the caller, who also gives the time:

```php
// src/Orders/Application/PlaceOrder.php
final readonly class PlaceOrder
{
    public function __construct(private OrderRepository $orders, private ProductGateway $products) {}

    public function run(Caller $caller, PlaceOrderInput $input): OrderView
    {
        $products = $this->products->listProducts(array_column($input->lines, 'productId'));
        $order = Order::place(OrderId::new(), $caller->id, $input->lines, $products, $caller->now);
        $this->orders->save($order);

        return OrderView::of($order);
    }
}
```

The action decides nothing. It asks the order, and the order applies its [rules](./write-a-rule.md).

## What it receives

The caller sends the lines of the order, and nothing else. The input is a class of its own:

```php
// src/Orders/Application/PlaceOrderInput.php
final class PlaceOrderInput
{
    /** @var list<WantedLine> */
    #[ListOf(WantedLine::class)]
    #[Length(1, 100)]
    public array $lines;
}
```

Orbel checks the input before the action runs. A missing field, an unknown field or a wrong type is refused, and the answer
names each one.

| You want | You write |
| --- | --- |
| A required field | `public string $note;` |
| An optional field | `public ?string $note = null;` |
| A length | `#[Length(1, 200)]` |
| A choice | `#[OneOf('a', 'b')]` |

## What it shows

The view is what the caller sees. A field that is not in the view is never shown:

```php
// src/Orders/Application/OrderView.php
final readonly class OrderView extends View
{
    /** @param list<OrderLine> $lines */
    public function __construct(
        public OrderId $id,
        public UserId $customerId,
        public OrderStatus $status,
        #[ListOf(OrderLine::class)]
        public array $lines,
        public Money $total,
        public \DateTimeImmutable $placedAt,
    ) {}
}
```

## One change at a time

An action changes one thing, in one transaction. If anything fails, nothing is saved. What must happen next follows with an
[event](./events.md).
