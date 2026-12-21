# Services and tables

The `Service` of a domain is its façade: the interface layer and the other domains read and change the domain
through it only. It keeps its model in a `*store.Table`:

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

`store.NewTable[Product]` works on the table `products`, named after the model, in JSON files or in the
database: the code is the same.

| Method | Does |
| --- | --- |
| `Paginate(ctx, page, filter, options...)` | A page of the rows whose fields match `filter` |
| `Find(ctx, id)` | The row of the id, or a not found error that answers `404` |
| `FindMany(ctx, ids)` | The rows of many ids at once, by id |
| `First(ctx, filter, options...)` | The first matching row, and whether there is one |
| `Create(ctx, values)` | Stores a row made of the params |
| `Update(ctx, id, values)` | Changes the fields that the params hold |
| `Delete(ctx, id)` | Deletes the row |

## Filter and sort

A filter is a struct whose json fields select rows; `store.SortBy` orders them, `-` first for descending:

```go
type filter struct {
	Name string `json:"name,omitempty"`
}

func (s *Service) List(ctx context.Context, page store.PageRequest, params ListParams) (store.Page[Product], error) {
	return s.table.Paginate(ctx, page, filter{Name: params.Name}, store.SortBy(params.Sort))
}
```

Allow the sorts in the params: `Sort string `json:"sort,omitempty" validate:"oneof=id -id name -name"``.

## Between domains

A domain that needs another receives its `Service` in its constructor:

```go
func NewService(storage *store.Storage, customers *customers.Service) *Service
```

It never reads the table of the other domain. Related models hold the id of the other: a post has
`UserID int` with `json:"user_id"`, and lists the posts of a user with `filter{UserID: userID}`. Never query
inside a loop: `FindMany` reads the rows of many ids at once.

## Seeds

`internal/products/seed.go` fills the table with fake rows for `orbel db seed`:

```go
func Seed(ctx context.Context, seed *store.Seeder) error {
	return seed.Table(ctx, "products", 20, fakeProduct)
}

func fakeProduct(fake *store.Fake, n int) any {
	return CreateParams{Name: fake.Name(), Price: float64(fake.Number(1, 100))}
}
```

`routes/api.go` adds it with `app.AddSeeds(products.Seed)`. `store.Fake` gives `Name`, `Email`, `Word`,
`Sentence`, `Number`, `Bool` and `Date`; `store.Pick(fake, values)` picks one of the values.
