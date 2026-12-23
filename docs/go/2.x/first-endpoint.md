# Your first endpoint

## Introduction

An endpoint in Orbel is made of a route, a method of a handler and a test. This page walks you through
adding a `products` domain to a new project, with its five endpoints, then a sixth one that applies a business rule.
Along the way, you will see what Orbel does for you at each step.

## Creating the domain

The `make resource` command writes a whole domain from the fields of its model. Each field is a name and a type:

```bash
orbel make resource Product name:string price:number published:boolean
orbel migrate
```

A field is a `string`, an `email`, a `url`, a `uuid`, a `date`, a `datetime`, an `integer`, a `number` or a `boolean`.
The first command writes the package `internal/products`, with one file per role:

| File | Role |
| --- | --- |
| `routes.go` | The list of the endpoints |
| `handler.go` | What answers each endpoint |
| `params.go` | What a client sends, with its rules |
| `response.go` | The JSON of a product: the public contract of the API |
| `service.go` | The use cases: list, find, create, update, delete |
| `product.go` | The model: what is stored |

It also writes the migration of the table, `database/migrations/0001_create_products.sql`, which `orbel migrate`
applies, and the tests, `tests/feature/products/products_test.go`, and it adds the domain to the last version of the
API, in `bootstrap/routes.go`:

```go
app.Version(1,
	products.Routes(app))
```

Start the API again with `orbel serve`. The five endpoints answer under `/v1/products`:

```bash
curl -X POST http://localhost:8000/v1/products \
  -H 'Content-Type: application/json' \
  -d '{"name": "Lamp", "price": 49.9, "published": false}'
```

```json
{"data": {"id": 1, "name": "Lamp", "price": 49.9, "published": false}}
```

## Reading the code

### The input

`CreateParams` lists the fields that a client sends. The type of a field and its `validate` tag are its rules. The
command cannot guess the bounds of a price, so add them:

```go
// CreateParams are what a request that creates a product gives.
type CreateParams struct {
	Name      string  `json:"name" validate:"required,min=1,max=255"`
	Price     float64 `json:"price" validate:"required,min=0,max=100000"`
	Published bool    `json:"published" validate:"required"`
}
```

`UpdateParams`, below it, has the fields of a change: give its `Price` the same bounds.

### The handler

Each method of the handler answers one endpoint, and calls one method of the service:

```go
// Show answers a product.
func (h *Handler) Show(r *orbel.Request, in ShowParams) (Response, error) {
	product, err := h.service.Find(r.Context(), in.ID)

	return NewResponse(product), err
}

// Create creates a product, and answers 201 with its location.
func (h *Handler) Create(r *orbel.Request, in CreateParams) (orbel.Created[Response], error) {
	product, err := h.service.Create(r.Context(), in)

	return orbel.Created[Response]{Body: NewResponse(product)}, err
}
```

Short as it is, this handler already handles every case of the two endpoints:

- The `{id:int}` segment reaches `Show` as an `int`, in `in.ID`.
- An invalid body never reaches `Create`: the client receives a `422` that lists every wrong field.
- `CreateParams` holds only the fields it declares, so an unexpected field never reaches the storage.
- `orbel.Created` answers `201` with the `Location` of the new product.
- The response is wrapped in `{"data": ...}`, and a product that does not exist becomes a `404` problem details
  response.

## Adding an endpoint

A product is published once. That rule belongs to the model, which changes, or refuses:

```go
// internal/products/product.go

// Publish shows the product to everyone. A product is published once.
func (p *Product) Publish() error {
	if p.Published {
		return domain.Refused("The product is already published.")
	}

	p.Published = true

	return nil
}
```

`domain` is the package `github.com/orbelhq/go-framework/v2/domain`. The service applies the rule to the stored row, in
one step:

```go
// internal/products/service.go

// Publish publishes a product.
func (s *Service) Publish(ctx context.Context, id int) (Product, error) {
	return s.table.Change(ctx, id, (*Product).Publish)
}
```

The handler answers the product:

```go
// internal/products/handler.go

// Publish publishes a product, once: the second time answers 409.
func (h *Handler) Publish(r *orbel.Request, in ShowParams) (Response, error) {
	product, err := h.service.Publish(r.Context(), in.ID)

	return NewResponse(product), err
}
```

And the route joins the list of `internal/products/routes.go`:

```go
orbel.Post("/products/{id:int}/publish", handler.Publish).Summary("Publish a product"),
```

The first `POST /v1/products/1/publish` answers `200` with the product, the second one `409` with the message of the
rule. [Models and tables](./tables#business-rules) says more about `Change`.

## Testing the endpoint

`make resource` wrote the tests of the first five endpoints. Its helper `apiWithOne` gives an API where one product was
created. Add a test for your endpoint to `tests/feature/products/products_test.go`:

```go
func TestAProductIsPublishedOnce(t *testing.T) {
	api := orbeltest.New(t, bootstrap.API)
	api.Post(path, sent(`"name":"Lamp","price":49.9,"published":false`))

	if res := api.Post(path+"/1/publish", nil); res.Status != http.StatusOK {
		t.Errorf("publish = %d, want 200; body: %s", res.Status, res.Body)
	}

	if res := api.Post(path+"/1/publish", nil); res.Status != http.StatusConflict {
		t.Errorf("publish twice = %d, want 409; body: %s", res.Status, res.Body)
	}
}
```

Then run the checks of the project:

```bash
orbel check
```

When the command passes, your endpoint is done.
