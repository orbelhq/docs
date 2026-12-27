# Domains in layers

## Introduction

Most domains are [flat](./structure#the-role-of-each-file): a service, a table and a few rules. In some domains, the
rules weigh more than the storage, such as an order with its lines, its states and its refusals. Such a domain may be
written in four layers, so that its rules know neither the database nor HTTP.

This page follows the domain `orders` of the [example of the
skeleton](https://github.com/orbelhq/rust/tree/1.x/examples/layered), which holds the whole code and its tests.

## The four folders

The domain is still one module of `src/`, with a module for each layer:

```text
src/orders.rs               the list of the layers
src/orders/
├── domain/                 the order, its values, its errors and its ports
├── application/            the use cases, one function each
├── infrastructure/         the adapters of the ports: SQL, the clients of other APIs
├── http/                   the routes, the handlers, the params and the responses
└── module.rs               ties them together
```

Each folder has its file beside it, such as `domain.rs`, which exports what the next layer uses. `orbel check` holds
each layer to its role:

| Layer | Uses |
| --- | --- |
| `domain` | Itself, what computes in the standard library, and the crate `thiserror` for the text of its errors |
| `application` | `domain` |
| `infrastructure` | `domain`, `application`, the storage, the service of another domain |
| `http` | `application`, `domain` |

`http` calls a use case, never a port, even one that `domain` declares. `module.rs` gives the storage to the adapters.

The example needs two crates, `cargo add uuid thiserror --features uuid/v4`.

## The domain

The model is a plain struct that keeps its rules by itself. It changes until it is closed, and counts its versions:

```rust
impl Order {
    /// Refuses when the client read another version. Without one, any version is accepted.
    pub(crate) fn expect(&self, read: Option<i64>) -> Result<(), OrderError> {
        if read.is_none_or(|version| version == self.version) { Ok(()) } else { Err(OrderError::Stale) }
    }

    /// Pays the order, once, and never after it was cancelled.
    pub(crate) fn pay(&mut self) -> Result<(), OrderError> {
        self.close(OrderStatus::Paid)
    }

    fn close(&mut self, status: OrderStatus) -> Result<(), OrderError> {
        if self.status != OrderStatus::Placed {
            return Err(OrderError::Closed(self.status));
        }

        self.status = status;
        self.version += 1;
        Ok(())
    }
}
```

Its errors are an enum of its own, which names no status:

```rust
/// Why the orders refuse, without a word of HTTP.
#[derive(Debug, thiserror::Error)]
pub(crate) enum OrderError {
    /// The order was paid or cancelled: it changes no more.
    #[error("The order is already {}.", .0.name())]
    Closed(OrderStatus),
    /// The order is no longer in the version that the client read.
    #[error("The order has changed since you read it.")]
    Stale,
    /// No order has this id.
    #[error("No order has the id {0}.")]
    Missing(String),
    /// What keeps the orders failed.
    #[error("The orders cannot be read or written.")]
    Unavailable(#[source] Box<dyn Error + Send + Sync>),
}
```

What it needs from outside is a port, a trait in its own words:

```rust
/// Where the orders are kept: a port, which `infrastructure` implements.
pub(crate) trait Orders: Clone + Send + Sync + 'static {
    /// The order of the id. An error when there is none.
    fn find(&self, id: &str) -> impl Future<Output = Result<Order, OrderError>> + Send;

    /// Keeps a new order.
    fn add(&self, order: Order) -> impl Future<Output = Result<(), OrderError>> + Send;

    /// Applies a rule to the stored order in one step, and gives what it became: of two calls at once, the second reads
    /// what the first stored.
    fn change(
        &self,
        id: &str,
        rule: impl FnOnce(&mut Order) -> Result<(), OrderError> + Send,
    ) -> impl Future<Output = Result<Order, OrderError>> + Send;
}
```

There is nothing to configure: `orbel check` refuses Orbel, SQL, a file or HTTP in a layer `domain`.

## The use cases

A use case is a function. It receives the port, never the adapter:

```rust
/// Pays an order, unless it is no longer in the version that the client read.
pub(crate) async fn pay_order(orders: &impl Orders, id: &str, read: Option<i64>) -> Result<Order, OrderError> {
    let rule = |order: &mut Order| {
        order.expect(read)?;
        order.pay()
    };

    orders.change(id, rule).await
}
```

## The infrastructure

The adapter keeps the orders in a [table](./tables#ids-that-the-domain-gives). Its `OrderRow` is the stored row, which
turns into an `Order` and back:

```rust
/// The orders in their table: the adapter of the port.
#[derive(Debug, Clone)]
pub(crate) struct SqlOrders {
    table: Table<OrderRow>,
}

impl Orders for SqlOrders {
    async fn change(
        &self,
        id: &str,
        rule: impl FnOnce(&mut Order) -> Result<(), OrderError> + Send,
    ) -> Result<Order, OrderError> {
        let change = |stored: &mut OrderRow| {
            let mut order = stored.clone().into();
            rule(&mut order)?;
            *stored = order.into();
            Ok(())
        };

        // The refusal of the rule comes back as the domain wrote it.
        self.table.change(id, change).await.map(Into::into).map_err(|error| match error {
            Changed::Refused(refusal) => refusal,
            Changed::Store(error) => error.into(),
        })
    }

    // find and add read and create a row the same way
}
```

The row is held between the read and the write, so of two changes at once, the second one sees what the first one
stored. A `From<StoreError>` turns the error of the table into the words of the domain, such as an unknown id into
`Missing`.

## The HTTP layer

The handlers call the use cases, and read the version that the client saw from
[`If-Match`](./http#a-version-of-your-own):

```rust
/// Pays an order, once: the second time answers 409.
pub(crate) async fn pay<O: Orders>(
    State(orders): State<O>,
    Path(OrderId(id)): Path<OrderId>,
    precondition: Precondition,
) -> Result<Versioned<Resource<OrderResponse>>> {
    Ok(shown(pay_order(&orders, &id, precondition.expected()?).await?))
}
```

They know the port `Orders`, not its adapter. The response names the version of the order in its `ETag`, with a
[`Versioned`](./responses#the-version-of-a-resource).

## The module

`module.rs` binds the port to its adapter, gives the routes, and says how each error of the domain is answered. The
`match` does not compile until every error has its status:

```rust
/// The routes of the orders, whose port is bound to its adapter.
pub(crate) fn routes(app: &App) -> Routes {
    http::routes(SqlOrders::new(app.storage()))
}

/// The status of each refusal of the domain, which knows nothing of HTTP.
impl From<OrderError> for Problem {
    fn from(error: OrderError) -> Self {
        let status = match error {
            OrderError::Closed(_) => StatusCode::CONFLICT,
            OrderError::Stale => StatusCode::PRECONDITION_FAILED,
            OrderError::Missing(_) => StatusCode::NOT_FOUND,
            // The adapter gives the error of its table: 503 when the database is down. Any other is a logged 500.
            OrderError::Unavailable(cause) => {
                return cause.downcast::<StoreError>().map_or_else(Self::internal, |error| (*error).into());
            }
        };

        Self::new(status, error.to_string())
    }
}
```

`src/bootstrap/routes.rs` lists it in a version, beside the flat domains:

```rust
.version(1, orders::routes)
```

## Calling another domain

A domain in layers reaches another one behind a port of its own. The adapter, in `infrastructure`, calls the service of
the other domain, which `module.rs` gives it. This one is a convention, which `orbel check` does not hold.

When another domain calls this one, `service.rs` stands beside `module.rs`, with the use cases that the others may call.
It builds the adapters, so that nobody else has to: `orbel check` refuses the `infrastructure` of another domain.

```rust
/// What another domain may ask of the orders.
#[derive(Clone)]
pub(crate) struct OrderService {
    orders: SqlOrders,
}

impl OrderService {
    pub(crate) fn new(storage: &Storage) -> Self {
        Self { orders: SqlOrders::new(storage) }
    }

    pub(crate) async fn find(&self, id: &str) -> Result<Order, OrderError> {
        show_order(&self.orders, id).await
    }
}
```

`src/orders.rs` exports it, and the other domain holds it as it holds the service of a flat domain:
`OrderService::new(app.storage())`.

## Testing the rules

The rules need neither a request nor a database, so their tests sit beside them, in the file of the model:

```rust
#[test]
fn changes_no_more_once_it_is_closed() -> Result<(), OrderError> {
    let mut order = placed();
    order.cancel()?;

    assert!(matches!(order.pay(), Err(OrderError::Closed(OrderStatus::Cancelled))));
    assert_eq!(order.version, 2);
    Ok(())
}
```

Here `placed` gives a new order of two lines.
