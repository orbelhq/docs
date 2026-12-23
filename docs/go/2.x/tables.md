# Models and tables

## Introduction

A model is a plain struct that holds the fields of a record and the rules that it keeps by itself. A table reads and
writes those models in the SQL table of the same name. The table stays inside the service of its domain: the handlers
and the other domains call the service, and never see the storage.

## Defining models

A model has an `ID` and a `json` tag per field, in `snake_case`, which names the column:

```go
package users

// User is a user as it is stored. The API shows it as a Response, its public contract.
type User struct {
	ID     int    `json:"id"`
	Email  string `json:"email" store:"unique"`
	Name   string `json:"name"`
	Active bool   `json:"active"`
}
```

A field is a `string`, an `int`, a `float64`, a `bool` or a `time.Time`, a pointer to one of them when its column
accepts `NULL`, or a struct or a list, stored as JSON in a text column.

## Opening a table

The service of a domain receives the storage, and opens the table of its model:

```go
// Service reads and changes the users. Every other domain goes through it.
type Service struct {
	table *store.Table[User]
}

// NewService reads and changes the users of the storage.
func NewService(storage *store.Storage) *Service {
	return &Service{table: store.NewTable[User](storage)}
}

// Find is a user, by its id.
func (s *Service) Find(ctx context.Context, id int) (User, error) {
	return s.table.Find(ctx, id)
}
```

The table takes its name from the model: `User` is stored in `users`, and `OrderLine` in `order_lines`. A
[migration](./database#migrations) creates it. A struct that cannot be a model stops the start of the API.

## Reading and writing

Each method takes the context first:

| Method | What it does |
| --- | --- |
| `Find(ctx, id)` | Gives the model, or the error of a `404` |
| `First(ctx, filter)` | Gives the first model with these values, and whether there is one |
| `FindMany(ctx, ids)` | Gives the models of these ids, in a map by id, in one read |
| `Paginate(ctx, page, filter, store.SortBy("-id"))` | Gives a [page](./responses#pagination) of models, filtered and sorted |
| `Create(ctx, values)` | Stores a new row, and gives the model with its `ID` |
| `Update(ctx, id, values, checks...)` | Changes the fields given and keeps the others |
| `Change(ctx, id, rule)` | Applies a [business rule](#business-rules) |
| `Delete(ctx, id, checks...)` | Removes the row |

The values are the params of the request, or a model. An unknown id answers `404` with `Nothing in users has the id 7.`,
so your code has no check to write. The checks of a write serve [`If-Match`](./http#concurrent-changes-with-if-match).

## Business rules

A rule on what is stored is a method of the model. It changes the model, or returns a `Refused` of the package
`github.com/orbelhq/go-framework/v2/domain`, which the client receives as a `409`:

```go
// Deactivate makes the user inactive. A user is deactivated once: the API answers 409 to the second time.
func (u *User) Deactivate() error {
	if !u.Active {
		return domain.Refused("The user is already deactivated.")
	}

	u.Active = false

	return nil
}
```

The service applies it with `Change`, which reads the row, runs the rule and writes the result in one step:

```go
// Deactivate deactivates the user in one step: of two requests at once, the second is refused.
func (s *Service) Deactivate(ctx context.Context, id int) (User, error) {
	return s.table.Change(ctx, id, (*User).Deactivate)
}
```

The row is held between the read and the write. So when two requests arrive at once, the second one sees what the first
one stored, and is refused. Use `Change` whenever a write depends on what is stored, such as a stock that must not go
below zero:

```go
// internal/products/product.go

// Reserve takes a quantity out of the stock, which never goes below zero.
func (p *Product) Reserve(quantity int) error {
	if p.Stock < quantity {
		return domain.Refused("The stock is too low.")
	}

	p.Stock -= quantity

	return nil
}
```

A rule with an argument is called in a function:

```go
// internal/products/service.go

// Reserve takes a quantity of the product out of its stock, in one step.
func (s *Service) Reserve(ctx context.Context, id, quantity int) (Product, error) {
	return s.table.Change(ctx, id, func(product *Product) error {
		return product.Reserve(quantity)
	})
}
```

A rule that reads nothing but the model is [tested](./testing#testing-a-business-rule) without HTTP nor a database.

## Ids that the domain gives

By default, the database gives an integer to each new row. A model whose id is a text gives its own, such as a UUID that
exists before the row is stored. Its table is a `KeyedTable`, which names the type of the id:

```go
// SQLOrders implements domain.Orders.
type SQLOrders struct {
	table *store.KeyedTable[Order, string]
}

// NewSQLOrders keeps the orders in the storage.
func NewSQLOrders(storage *store.Storage) *SQLOrders {
	return &SQLOrders{table: store.NewKeyedTable[Order, string](storage)}
}
```

Its column is `id CHAR(36) PRIMARY KEY` in the migration, and `Create` receives the id with the other values. Every
method of the table takes it, and the route says `{id:uuid}`.

## Unique fields

Tag a field that only one row may have with `store:"unique"`, as `Email` above, and give its column a `UNIQUE`
constraint in the migration:

```sql
email VARCHAR(254) NOT NULL UNIQUE
```

A value already taken then answers `422` with the name of the field. The constraint decides between two requests that
send the same value at the same moment: one passes, the other receives the same `422`, or a `409` inside a
[transaction](./database#transactions).

## Related models

There is no relation to declare. An order belongs to a user through its `UserID`. The service of the orders lists those
of a user from its own table, with a [filter](./responses#filtering-and-sorting):

```go
return s.table.Paginate(ctx, page, filter{UserID: in.UserID}, store.SortBy(in.Sort))
```

For the other side, it asks the service of the users, `users.Find(ctx, order.UserID)`.

### Avoiding one read per row

To show the users of a whole page of orders, read them all at once with `FindMany`, instead of one read per order. The
table belongs to the users, so their service has a method that calls it:

```go
// internal/users/service.go

// FindMany is the users of these ids, by id.
func (s *Service) FindMany(ctx context.Context, ids []int) (map[int]User, error) {
	return s.table.FindMany(ctx, ids)
}
```

The orders then find each user by its id:

```go
ids := make([]int, len(orders))
for i, order := range orders {
	ids[i] = order.UserID
}

return buyers.FindMany(ctx, ids) // the user of an order is buyers[order.UserID]
```
