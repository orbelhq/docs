# Services and tables

## Introduction

The `Service` of a domain is its façade: the interface layer and the other domains read and change the domain
through it only. A service keeps its model in a `*store.Table`, which stores rows in JSON files or in the
database with the same code.

## Defining services

A service holds its table, and its constructor builds it from the storage of the application:

```go
// Service is the façade of the products.
type Service struct {
	table *store.Table[Product]
}

// NewService keeps the products in the table products of the storage.
func NewService(storage *store.Storage) *Service {
	return &Service{table: store.NewTable[Product](storage)}
}
```

`store.NewTable[Product]` works on the `products` table, named after the model.

## Retrieving and writing rows

Every table offers the same methods:

| Method | What it does |
| --- | --- |
| `Paginate(ctx, page, filter, options...)` | A page of the rows whose fields match `filter` |
| `Find(ctx, id)` | The row of the id, or a not found error that answers `404` |
| `FindMany(ctx, ids)` | The rows of many ids at once, by id |
| `First(ctx, filter, options...)` | The first matching row, and whether there is one |
| `Create(ctx, values)` | Stores a row made of the params |
| `Update(ctx, id, values)` | Changes the fields that the params hold |
| `Delete(ctx, id)` | Deletes the row |

### Filtering and sorting

A filter is a struct whose JSON fields select rows. `store.SortBy` orders them, with a `-` first for a descending
order:

```go
type filter struct {
	Name string `json:"name,omitempty"`
}

func (s *Service) List(ctx context.Context, page store.PageRequest, params ListParams) (store.Page[Product], error) {
	return s.table.Paginate(ctx, page, filter{Name: params.Name}, store.SortBy(params.Sort))
}
```

Declare the sorts a client may ask for in the params:

```go
Sort string `json:"sort,omitempty" validate:"oneof=id -id name -name"`
```

## Between domains

A domain that needs another receives its `Service` in its constructor:

```go
func NewService(storage *store.Storage, customers *customers.Service) *Service
```

It never reads the table of the other domain.

### Related models

A model holds the id of the model it belongs to. A post has a `UserID int` field, tagged `json:"user_id"`, and lists
the posts of a user with `filter{UserID: userID}`.

> [!WARNING]
> Never query inside a loop. `FindMany` reads the rows of many ids at once.

## Seeding

A seed fills a table with fake rows, for `orbel db seed`. Write it in the application layer, such as
`internal/products/seed.go`:

```go
func Seed(ctx context.Context, seed *store.Seeder) error {
	return seed.Table(ctx, "products", 20, fakeProduct)
}

func fakeProduct(fake *store.Fake, n int) any {
	return CreateParams{Name: fake.Name(), Price: float64(fake.Number(1, 100))}
}
```

Then add it in `routes/api.go`:

```go
app.AddSeeds(products.Seed)
```

`store.Fake` gives `Name`, `Email`, `Word`, `Sentence`, `Number`, `Bool` and `Date`, and `store.Pick(fake, values)`
picks one of the values.
