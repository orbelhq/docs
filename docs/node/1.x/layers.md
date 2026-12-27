# Domains in layers

## Introduction

Most domains are [flat](./structure#the-role-of-each-file): a service, a table and a few rules. In some domains, the
rules weigh more than the storage, such as an order with its lines, its states and its refusals. Such a domain may be
written in four layers, so that its rules know neither the database nor HTTP.

This page follows the domain `orders` of the [example of the
skeleton](https://github.com/orbelhq/node/tree/1.x/examples/layered), which holds the whole code and its tests.

## The four folders

The domain is still one folder of `src/`, with a folder for each layer:

```text
src/orders/
├── domain/                 the order, its values, its errors and its ports
├── application/            the use cases, one class each
├── infrastructure/         the adapters of the ports: SQL, the clients of other APIs
├── http/                   the routes, the controller, the params and the responses
└── order.module.ts         ties them together
```

`orbel check` holds each folder to its role:

| Folder | Uses |
| --- | --- |
| `domain` | Its own files, in pure TypeScript |
| `application` | `domain` |
| `infrastructure` | `domain`, `application`, the storage, the service of another domain |
| `http` | `application`, `domain` |

`http` calls a use case, never a port, even one that `domain` declares. `order.module.ts` gives the storage to the
adapters, and calls none of their methods.

## The domain

The model is a class that keeps its rules by itself. An order never changes: a rule gives the next version of it, or
throws:

```ts
/** An order and its rules. It never changes: a rule gives the next version of it, or throws. */
export class Order {
  readonly state: OrderState;

  constructor(state: OrderState) {
    this.state = state;
  }

  /** An order is paid once, and never after it was cancelled. `expected` is the version that the client read. */
  pay(expected?: number): Order {
    return this.#close('paid', expected);
  }

  #close(status: 'paid' | 'cancelled', expected = this.state.version): Order {
    if (this.state.version !== expected) {
      throw new OrderChanged();
    }

    if (this.state.status !== 'placed') {
      throw new OrderClosed(this.state.status);
    }

    return new Order({ ...this.state, status, version: this.state.version + 1 });
  }
}
```

Its errors are plain JavaScript errors, which name no status:

```ts
/** The order was paid or cancelled: it changes no more. */
export class OrderClosed extends Error {
  override readonly name = 'OrderClosed';

  constructor(status: string) {
    super(`The order is already ${status}.`);
  }
}

/** The order is no longer the one that the client read. */
export class OrderChanged extends Error {
  override readonly name = 'OrderChanged';

  constructor() {
    super('The order changed since you read it: read it again.');
  }
}
```

What it needs from outside is a port, an interface in its own words:

```ts
/** Where the orders are kept: a port, that `infrastructure/` implements. */
export interface Orders {
  /** The order of the id. Throws an `OrderNotFound` when there is none. */
  readonly find: (id: string) => Promise<Order>;
  readonly add: (order: Order) => Promise<void>;
  /**
   * Applies a rule to the stored order in one step, and gives what it became: of two calls at once, the second reads
   * what the first stored. Throws as `find` and the rule do.
   */
  readonly change: (id: string, rule: (order: Order) => Order) => Promise<Order>;
}
```

There is nothing to configure: `orbel check` refuses Orbel, SQL, a file or HTTP in a folder `domain`.

## The use cases

A use case is a class with one method, `run`. It receives the port, never the adapter:

```ts
/** Pays an order, unless it changed since the version that the client read. */
export class PayOrder {
  readonly #orders: Orders;

  constructor(orders: Orders) {
    this.#orders = orders;
  }

  run(id: string, expected?: number): Promise<Order> {
    return this.#orders.change(id, (order) => order.pay(expected));
  }
}
```

## The infrastructure

The adapter keeps the orders in a [table](./tables#ids-that-the-domain-gives), whose rows have a schema of their own,
`StoredOrder`. It turns a row into an `Order`, and an unknown id into the error of the domain:

```ts
/** Gives the error of the domain, which does not know the table, for an id that no row has. */
function refuse(error: unknown): never {
  throw error instanceof MissingRowError ? new OrderNotFound({ cause: error }) : error;
}

/** The orders in the SQL database of the API. */
export class SqlOrders implements Orders {
  readonly #table: Table<StoredOrder>;

  constructor(storage: Storage) {
    this.#table = storage.table('orders', StoredOrder);
  }

  async change(id: string, rule: (order: Order) => Order): Promise<Order> {
    const change = (row: StoredOrder): Pick<StoredOrder, 'status' | 'version'> => {
      const { status, version } = rule(new Order(row)).state;

      return { status, version };
    };

    return new Order(await this.#table.change(id, change).catch(refuse));
  }
}
```

`find` and `add` read and create a row the same way. The row is held between the read and the write, so of two changes
at once, the second one sees what the first one stored.

## The HTTP layer

The controller calls the use cases, and reads the version that the client saw from
[`If-Match`](./http#a-version-of-your-own):

```ts
/** Pays an order, once: the second time answers 409. */
readonly pay = async ({ params, precondition }: Change): Promise<OrderView> =>
  viewOf(await this.#orders.pay.run(params.id, precondition.expected(Number)));
```

Here `Change` is the `Context` of these routes, `viewOf` adds the total to the order, and `expected` gives `undefined`
for `If-Match: *`, which takes any version. The response names the version of the order in its `ETag`, with
[`versioned`](./responses#the-version-of-a-resource):

```ts
/** The JSON of an order, whose `ETag` is the version of the order. */
export const OrderResponse = versioned(shown, (order) => order.version);
```

## The module

`order.module.ts` binds each port to its adapter, says how each error of the domain is answered, and gives the routes:

```ts
/** The orders: gives the errors of the domain a status, binds its port to its adapter, and declares its routes. */
export function ordersModule(app: App): RouteList {
  const orders = new SqlOrders(app.storage);

  app.problems([OrderNotFound, 404], [OrderClosed, { status: 409, title: 'The order is closed' }], [OrderChanged, 412]);

  return ordersRoutes({
    place: new PlaceOrder(orders),
    repeat: new RepeatOrder(orders),
    show: new ShowOrder(orders),
    pay: new PayOrder(orders),
    cancel: new CancelOrder(orders),
  });
}
```

`bootstrap/routes.ts` lists it in a version, beside the flat domains:

```ts
const v1 = [usersRoutes, ordersModule];
```

## Calling another domain

A domain in layers reaches another one behind a port of its own. The adapter, in `infrastructure`, calls the service of
the other domain, which `order.module.ts` gives it. This one is a convention, which `orbel check` does not hold.

When another domain calls this one, `order.service.ts` stands beside `order.module.ts`, with the use cases that the
others may call. It builds the adapters, so that nobody else has to: `orbel check` refuses the `infrastructure` of
another domain.

```ts
/** What another domain may ask of the orders. */
export class OrderService {
  readonly #show: ShowOrder;

  constructor(storage: Storage) {
    this.#show = new ShowOrder(new SqlOrders(storage));
  }

  find(id: string): Promise<Order> {
    return this.#show.run(id);
  }
}
```

The other domain receives it as it receives the service of a flat domain: `new OrderService(app.storage)`.

## Testing the rules

The rules need neither a request nor a database, so their tests build an order and call it, in `tests/unit`:

```ts
const order = Order.place('Ada', [{ product: 'Lamp', quantity: 2, unit_price: 3550 }]);

test('a closed order changes no more', () => {
  assert.throws(() => order.pay().cancel(), /already paid/);
  assert.throws(() => order.cancel().pay(), /already cancelled/);
});
```
