# Domains in layers

## Introduction

Most domains are [flat](./structure#the-role-of-each-file): a service, a table and a few rules. In some domains, the
rules weigh more than the storage, such as an order with its lines, its states and its refusals. Such a domain may be
written in four layers, so that its rules know neither the database nor HTTP.

This page follows the domain `orders` of the [example of the
skeleton](https://github.com/orbelhq/go/tree/2.x/examples/layered), which holds the whole code and its tests.

## The four folders

The domain is still one folder of `internal/`, with a package for each layer:

```text
internal/orders/
├── domain/                 the order, its values, its errors and its ports
├── application/            the use cases, one type each
├── infrastructure/         the adapters of the ports: SQL, the clients of other APIs
├── http/                   the routes, the handler, the params and the responses
└── module.go               ties them together
```

`orbel check` holds each folder to its role:

| Folder | Uses |
| --- | --- |
| `domain` | Itself, and the packages of the standard library that compute |
| `application` | `domain` |
| `infrastructure` | `domain`, `application`, the storage, the service of another domain |
| `http` | `application`, `domain` |

`http` calls a use case, never a port, even one that `domain` declares. `module.go` gives each adapter to the use cases,
and calls none of its methods.

## The domain

The model is a plain struct that keeps its rules by itself. It changes until it is closed, and counts its versions:

```go
// Expect refuses the order with ErrStale unless it is in the version that the client saw. A nil version is any.
func (o *Order) Expect(seen *int) error {
	if seen != nil && *seen != o.Version {
		return ErrStale
	}

	return nil
}

// Pay pays the order, once, and never after it was cancelled.
func (o *Order) Pay() error {
	return o.close(Paid)
}

func (o *Order) close(status Status) error {
	if o.Status != Placed {
		return &ClosedError{Status: o.Status}
	}

	o.Status = status
	o.Version++

	return nil
}
```

Its errors are plain Go errors, which name no status:

```go
// ErrStale tells that the order is no longer the one that the client saw.
var ErrStale = errors.New("the order has changed since you read it")

// ClosedError tells that the order was paid or cancelled: it changes no more.
type ClosedError struct {
	Status Status
}

func (e *ClosedError) Error() string {
	return fmt.Sprintf("The order is already %s.", e.Status)
}
```

What it needs from outside is a port, an interface in its own words:

```go
// Orders is where the orders are kept: a port, which infrastructure implements.
type Orders interface {
	// Find is the order of the id, or an error when there is none.
	Find(ctx context.Context, id string) (Order, error)
	Add(ctx context.Context, order Order) error
	// Change applies a rule to the stored order in one step, and gives what it became: of two calls at once, the second
	// reads what the first stored. It fails as Find and the rule do.
	Change(ctx context.Context, id string, rule func(order *Order) error) (Order, error)
}
```

There is nothing to configure: `orbel check` refuses Orbel, SQL, a file or HTTP in a folder `domain`.

## The use cases

A use case is a type with one method, `Run`. It receives the port, never the adapter:

```go
// PayOrder pays an order.
type PayOrder struct {
	orders domain.Orders
}

// NewPayOrder pays the orders kept there.
func NewPayOrder(orders domain.Orders) *PayOrder {
	return &PayOrder{orders: orders}
}

// Run pays the order, unless it is no longer in the version that the client saw.
func (p *PayOrder) Run(ctx context.Context, id string, seen *int) (domain.Order, error) {
	return p.orders.Change(ctx, id, func(order *domain.Order) error {
		if err := order.Expect(seen); err != nil {
			return fmt.Errorf("pay the order %s: %w", id, err)
		}

		return order.Pay()
	})
}
```

## The infrastructure

The adapter keeps the orders in a [table](./tables#ids-that-the-domain-gives). Its own `Order` is the stored row, with
the `json` tags that the model does without, and turns into a `domain.Order` and back:

```go
// SQLOrders implements domain.Orders.
type SQLOrders struct {
	table *store.KeyedTable[Order, string]
}

// Change applies the rule to the row that the transaction holds.
func (s *SQLOrders) Change(ctx context.Context, id string, rule func(*domain.Order) error) (domain.Order, error) {
	row, err := s.table.Change(ctx, id, func(stored *Order) error {
		order := stored.toDomain()
		err := rule(&order)
		*stored = newRow(order)

		return err
	})

	return row.toDomain(), err
}
```

`Find` and `Add` read and create a row the same way. The row is held between the read and the write, so of two changes
at once, the second one sees what the first one stored.

## The HTTP layer

The handler calls the use cases, and reads the version that the client saw from
[`If-Match`](./http#a-version-of-your-own):

```go
// Pay pays an order, once: the second time answers 409.
func (h *Handler) Pay(r *orbel.Request, in OrderParams) (Response, error) {
	seen, err := seenVersion(r)
	if err != nil {
		return Response{}, err
	}

	order, err := h.orders.Pay.Run(r.Context(), in.ID, seen)

	return NewResponse(order), err
}

// seenVersion is the version of the order in If-Match, nil for If-Match: *, which takes any.
func seenVersion(r *orbel.Request) (*int, error) {
	version, isSent, err := orbel.IfMatchVersion[int](r)
	if err != nil || !isSent {
		return nil, err
	}

	return &version, nil
}
```

The response names the version of the order in its `ETag`, with a
[`ResourceVersion`](./responses#the-version-of-a-resource) method.

## The module

`module.go` binds each port to its adapter, says how each error of the domain is answered, and gives the routes:

```go
// Module gives the errors of the domain a status, binds its port to its adapter, and declares its routes.
func Module(app *orbel.App) orbel.Routes {
	orders := infrastructure.NewSQLOrders(app.Storage())

	app.Problems(
		orbel.ProblemOf[*domain.ClosedError](409).WithType("", "The order is closed"),
		orbel.ProblemIs(domain.ErrStale, 412).WithType("", "The order has changed"),
	)

	return http.Routes(http.UseCases{
		Place:  application.NewPlaceOrder(orders),
		Show:   application.NewShowOrder(orders),
		Pay:    application.NewPayOrder(orders),
		Cancel: application.NewCancelOrder(orders),
	})
}
```

`bootstrap/routes.go` lists it in a version, beside the flat domains:

```go
app.Version(1, orders.Module(app))
```

## Calling another domain

A domain in layers reaches another one behind a port of its own. The adapter, in `infrastructure`, calls the service of
the other domain, which `module.go` gives it. This one is a convention, which `orbel check` does not hold.

When another domain calls this one, `service.go` stands beside `module.go`, with the use cases that the others may call.
It builds the adapters, so that nobody else has to: `orbel check` refuses the `infrastructure` of another domain.

```go
// Service is what another domain may ask of the orders.
type Service struct {
	show *application.ShowOrder
}

// NewService serves the orders of this storage.
func NewService(storage *store.Storage) *Service {
	return &Service{show: application.NewShowOrder(infrastructure.NewSQLOrders(storage))}
}

// Find is the order of the id, or an error when there is none.
func (s *Service) Find(ctx context.Context, id string) (domain.Order, error) {
	return s.show.Run(ctx, id)
}
```

The other domain receives it as it receives the service of a flat domain: `orders.NewService(app.Storage())`.

## Testing the rules

The rules need neither a request nor a database, so their tests are plain Go, in `tests/unit`:

```go
func TestAClosedOrderChangesNoMore(t *testing.T) {
	order := placed()
	if err := order.Cancel(); err != nil {
		t.Fatal(err)
	}

	if err := order.Pay(); err == nil || err.Error() != "The order is already cancelled." || order.Version != 2 {
		t.Errorf("Pay = %v, %+v, want a refusal and the version 2", err, order)
	}
}
```

Here `placed` gives a new order of two lines.
