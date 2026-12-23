# Domains in layers

## Introduction

Most domains are [flat](./structure#the-src-directory): a service, a table and a few rules. In some domains, the rules
weigh more than the storage, such as an order with its lines, its states and its refusals. Such a domain may be written in
four layers, so that its rules know neither the database nor HTTP.

This page follows the domain `Orders` of the [example of the
skeleton](https://github.com/orbelhq/php/tree/main/examples/layered), which holds the whole code and its tests.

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

## The domain

The model is a plain class that keeps its rules by itself. It changes only while it is open, and counts its versions:

```php
namespace App\Orders\Domain;

final readonly class Order
{
    /**
     * @param list<OrderLine> $lines
     */
    public function __construct(public string $id, public array $lines, public Revision $revision)
    {
        if ($lines === []) {
            throw new InvalidOrder('An order has a line at least.');
        }
    }

    /**
     * @param list<OrderLine> $lines
     */
    public function withLines(array $lines): self
    {
        return new self($this->id, $lines, $this->revision->next(OrderStatus::Open));
    }
}
```

Its errors are plain exceptions, `final class InvalidOrder extends DomainException {}`. What it needs from outside is a
port, an interface in its own words:

```php
namespace App\Orders\Domain;

use Closure;

interface Orders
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

List the namespace in `orbel.pure` of `phpstan.neon.dist`. `orbel check` then refuses Orbel, SQL, a file or HTTP in it:

```yaml
parameters:
    orbel:
        modules:
            App\Orders: []
        pure:
            - App\Orders\Domain
```

## The use cases

A use case is a class with one method, `__invoke`. It asks for the port, never for the adapter:

```php
namespace App\Orders\Application;

use App\Orders\Domain\Order;
use App\Orders\Domain\OrderLine;
use App\Orders\Domain\Orders;
use Closure;

final readonly class UpdateOrder
{
    public function __construct(private Orders $orders) {}

    /**
     * @param list<OrderLine> $lines
     * @param Closure(int): void $check
     */
    public function __invoke(string $id, array $lines, Closure $check): Order
    {
        return $this->orders->change($id, static function (Order $order) use ($lines, $check): Order {
            $check($order->revision->version);

            return $order->withLines($lines);
        });
    }
}
```

## The infrastructure

The adapter keeps the orders in a [table](./tables). `OrderRow` is the stored row, a `#[Model]` that builds an `Order` and
gives its values back:

```php
namespace App\Orders\Infrastructure;

final readonly class SqlOrders implements Orders
{
    /** @var Table<OrderRow> */
    private Table $table;

    public function __construct(Tables $tables)
    {
        $this->table = $tables->of(OrderRow::class);
    }

    #[Override]
    public function change(string $id, Closure $change): Order
    {
        $rule = static fn(OrderRow $row): array => OrderRow::valuesOf($change($row->order()));

        return $this->table->change($id, $rule)->order();
    }

    // find() and add() read and create a row the same way
}
```

The row is held between the read and the write, so of two changes at once, the second one sees what the first one stored.

## The HTTP layer

The controller calls the use cases. It gives the [`Precondition`](./http#a-version-of-your-own) as the check of the
version:

```php
public function update(string $id, OrderParams $params, Precondition $condition): OrderResponse
{
    return OrderResponse::of(($this->updateOrder)($id, $params->lines(), $condition->version(...)));
}
```

`OrderResponse::of` names the version of the order in its `ETag`, with `->etag($model->revision->version)`.

## The module

`OrderModule` binds each port to its adapter, and says how each error of the domain is answered:

```php
namespace App\Orders;

final class OrderModule
{
    public static function register(Application $app): Application
    {
        $app->container->factory(Orders::class, static fn(Container $container): Orders => $container->make(
            SqlOrders::class,
        ));

        return $app->problems([
            OrderNotFound::class => 404,
            OrderConfirmed::class => new Problem(
                409,
                'https://example.com/problems/order-confirmed',
                'Order confirmed',
            ),
            InvalidOrder::class => 422,
        ]);
    }
}
```

`bootstrap/routes.php` calls it, then lists the routes:

```php
return static fn(Application $app): Application => OrderModule::register($app)
    ->version(1, OrderRoutes::all());
```

## Calling another domain

A domain in layers reaches another one behind a port of its own. The adapter, in `Infrastructure`, calls the service of
the other domain, and the map of `phpstan.neon.dist` allows it, `App\Orders: [App\Products]`.

## Testing the rules

The rules need neither a request nor a database, so their tests are plain PHPUnit, in `tests/Unit`:

```php
public function testAConfirmedOrderNoLongerChanges(): void
{
    $order = Order::place([new OrderLine('PEN', 1, 200)])->confirmed();

    $this->expectException(OrderConfirmed::class);

    $order->withLines([new OrderLine('PEN', 2, 200)]);
}
```
