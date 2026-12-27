# Domains in layers

## Introduction

Most domains are [flat](./structure#the-src-directory): a service, a table and a few rules. In some domains, the rules
weigh more than the storage, such as an order with its lines, its states and its refusals. Such a domain may be written in
four layers, so that its rules know neither the database nor HTTP.

This page follows the domain `Orders` of the [example of the
skeleton](https://github.com/orbelhq/php/tree/3.x/examples/layered), which holds the whole code and its tests.

## The four folders

The domain is still one folder of `src/`, with a folder for each layer:

```text
src/Orders/
├── Domain/                 the order, its values, its errors and its ports
├── Application/            the use cases, one class each
├── Infrastructure/         the adapters of the ports: SQL, the clients of other APIs
├── Http/                   the routes, the controller, the params and the responses
└── OrderModule.php         ties them together
```

`orbel check` holds each folder to its role:

| Folder | Uses |
| --- | --- |
| `Domain` | Itself and the values of PHP |
| `Application` | `Domain` |
| `Infrastructure` | `Domain`, the storage, the service of another domain |
| `Http` | `Application`, `Domain` |

`Application` calls no function of the system either, such as `getenv()` or `file_get_contents()`: a port gives it what it
needs. `Http` calls a use case, never a port, even one that `Domain` declares.

## The domain

The model is a plain class that keeps its rules by itself. An order is paid or cancelled, once, and counts its versions:

```php
namespace App\Orders\Domain;

final readonly class Order
{
    public function __construct(public string $id, public Purchase $purchase, public Revision $revision) {}

    public static function place(Purchase $purchase): self
    {
        return new self(OrderId::next(), $purchase, new Revision());
    }

    public function pay(): self
    {
        return new self($this->id, $this->purchase, $this->revision->close(OrderStatus::Paid));
    }

    // cancel() closes it the same way
}
```

`Purchase` is what the customer orders, with a line at least. `Revision` is the status and the version, and refuses to
close an order twice:

```php
public function close(OrderStatus $status): self
{
    return $this->status === OrderStatus::Placed
        ? new self($status, $this->version + 1)
        : throw new OrderClosed(sprintf('The order is already %s.', $this->status->value));
}
```

Its errors are plain exceptions, `final class OrderClosed extends DomainException {}`. What it needs from outside is a
port, an interface in its own words:

```php
namespace App\Orders\Domain;

use Closure;

interface OrderRepository
{
    public function find(string $id): Order;

    public function add(Order $order): void;

    /**
     * @param Closure(Order): Order $change
     */
    public function change(string $id, Closure $change): Order;
}
```

### A pure domain

There is nothing to configure: `orbel check` refuses Orbel, a library, SQL, a file or HTTP in a folder `Domain`. A
namespace with another name may be held to the same rule, with a line in `orbel.pure` of `phpstan.neon.dist`:

```yaml
parameters:
    orbel:
        modules:
            App\Money: []
            App\Orders: [App\Money]
        pure:
            - App\Money
```

## The use cases

A use case is a class with one method, `__invoke`. The example has four, one for each route:

| Use case | Route |
| --- | --- |
| `PlaceOrder` | `POST /v1/orders`, once per [`Idempotency-Key`](./idempotency) |
| `ShowOrder` | `GET /v1/orders/{id}` |
| `PayOrder` | `POST /v1/orders/{id}/pay`, with `If-Match` |
| `CancelOrder` | `POST /v1/orders/{id}/cancel`, with `If-Match` |

A use case asks for the port, never for the adapter:

```php
namespace App\Orders\Application;

use App\Orders\Domain\Order;
use App\Orders\Domain\OrderRepository;
use Closure;

final readonly class PayOrder
{
    public function __construct(private OrderRepository $orders) {}

    /**
     * @param Closure(int): void $check gets the stored version, and throws to refuse it
     */
    public function __invoke(string $id, Closure $check): Order
    {
        return $this->orders->change($id, static function (Order $order) use ($check): Order {
            $check($order->revision->version);

            return $order->pay();
        });
    }
}
```

## The infrastructure

The adapter keeps the orders in a [table](./tables). `OrderRow` is the stored row, a `#[Model]` that builds an `Order` and
gives its values back:

```php
namespace App\Orders\Infrastructure;

final readonly class SqlOrderRepository implements OrderRepository
{
    /** @var Table<OrderRow> */
    private Table $table;

    public function __construct(Tables $tables)
    {
        $this->table = $tables->of(OrderRow::class);
    }

    // find() and add() read and create a row the same way

    #[Override]
    public function change(string $id, Closure $change): Order
    {
        $rule = static fn(OrderRow $row): array => OrderRow::valuesOf($change($row->order()));

        return self::known(fn(): OrderRow => $this->table->change($id, $rule));
    }

    /**
     * @param Closure(): OrderRow $read
     *
     * @throws OrderNotFound in the words of the domain, which does not know the table
     */
    private static function known(Closure $read): Order
    {
        try {
            return $read()->order();
        } catch (NotFoundException $error) {
            throw new OrderNotFound('No order has this id.', 0, $error);
        }
    }
}
```

The row is held between the read and the write, so of two changes at once, the second one sees what the first one stored.

## The HTTP layer

Each method of the controller asks for its use case. It gives the [`Precondition`](./http#a-version-of-your-own) as the
check of the version:

```php
public function pay(string $id, Precondition $condition, PayOrder $payOrder): OrderResponse
{
    return OrderResponse::of($payOrder($id, $condition->version(...)));
}
```

`OrderResponse::of` names the version of the order in its `ETag`, with `->etag($model->revision->version)`.
From 3.1, the answer of `pay` has it too: the client sends it back in its next `If-Match`, without reading the order
again.

## The module

`OrderModule` binds each port to its adapter, and says how each error of the domain is answered:

```php
namespace App\Orders;

final class OrderModule
{
    public static function register(Application $app): Application
    {
        return $app->services([OrderRepository::class => SqlOrderRepository::class])->problems([
            OrderNotFound::class => 404,
            OrderClosed::class => new Problem(
                409,
                'https://example.com/problems/order-closed',
                'The order is closed',
            ),
            InvalidOrder::class => 422,
        ]);
    }
}
```

A port that no line binds stops a worker when it starts, with the name of the port and of the class that needs it, before
a client meets the error. Under PHP-FPM, which starts the API again for each request, the route answers `500`. An adapter
that needs more than its types say is [built by a function](./configuration#choosing-a-service).

`bootstrap/routes.php` calls the module, then lists the routes:

```php
return static fn(Application $app): Application => OrderModule::register($app)
    ->version(1, OrderRoutes::all());
```

## Calling another domain

A domain in layers reaches another one behind a port of its own. The adapter, in `Infrastructure`, calls the service of
the other domain, and the map of `phpstan.neon.dist` allows it, `App\Orders: [App\Products]`.

When another domain calls this one, `OrderService` stands beside `OrderModule`, with the use cases that the others may
call. No other domain reads the layers of this one:

```php
namespace App\Orders;

final readonly class OrderService
{
    public function __construct(private ShowOrder $showOrder) {}

    public function find(string $id): Order
    {
        return ($this->showOrder)($id);
    }
}
```

The other domain names `OrderService` in the constructor of its service or of its adapter, and the container builds it.

## Testing the rules

The rules need neither a request nor a database, so their tests are plain PHPUnit, in `tests/Unit`:

```php
public function testACancelledOrderIsNotPaid(): void
{
    $order = self::placed()->cancel();

    $this->expectExceptionObject(new OrderClosed('The order is already cancelled.'));
    $order->pay();
}

// ...

private static function placed(): Order
{
    return Order::place(new Purchase('Ada', [new OrderLine('Lamp', 2, 3550), new OrderLine('Desk', 1, 12000)]));
}
```
