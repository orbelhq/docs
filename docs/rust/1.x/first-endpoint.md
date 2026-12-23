# Your first endpoint

## Introduction

An endpoint in Orbel is made of a route, a handler and a test. This page walks you through
adding a `products` domain to a new project, with its five endpoints, then a sixth one that applies a business rule.
Along the way, you will see what Orbel does for you at each step.

## Creating the domain

The `make resource` command writes a whole domain from the fields of its model. Each field is a name and a type:

```bash
orbel make resource Product name:string price:number published:boolean
orbel migrate
```

A field is a `string`, an `email`, a `url`, a `uuid`, a `date`, a `datetime`, an `integer`, a `number` or a `boolean`.
The first command writes the module `src/products`, with one file per role:

| File | Role |
| --- | --- |
| `routes.rs` | The list of the endpoints |
| `handlers.rs` | What answers each endpoint |
| `params.rs` | What a client sends, with its rules |
| `response.rs` | The JSON of a product: the public contract of the API |
| `service.rs` | The use cases: list, find, create, update, delete |
| `product.rs` | The model: what is stored |

It also writes the migration of the table, `src/database/migrations/0001_create_products.sql`, which `orbel migrate`
applies, and the tests, `tests/feature/products.rs`. It declares the module in `src/lib.rs`, and adds the domain to the
last version of the API, in `src/bootstrap/routes.rs`:

```rust
app(config).version(1, products::routes)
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

`CreateParams` lists the fields that a client sends. The type of a field and its `schemars` attribute are its rules. The
command cannot guess the bounds of a price, so add them:

```rust
/// What a request that creates a product must give.
#[derive(Debug, Deserialize, JsonSchema)]
pub(crate) struct CreateParams {
    #[schemars(length(min = 1, max = 255))]
    pub(crate) name: String,
    #[schemars(range(min = 0, max = 100_000))]
    pub(crate) price: f64,
    pub(crate) published: bool,
}
```

`UpdateParams`, below it, has the fields of a change: give its `Price` the same bounds.

### The handlers

Each function of `handlers.rs` answers one endpoint, and calls one method of the service:

```rust
/// Shows a product. An unknown id answers 404 by itself.
pub(crate) async fn show(
    State(service): State<ProductService>,
    Path(id): Path<i64>,
) -> Result<Resource<ProductResponse>> {
    Ok(Resource(service.find(id).await?.into()))
}

/// Creates a product, and answers 201 with its location.
pub(crate) async fn create(
    State(service): State<ProductService>,
    Json(params): Json<CreateParams>,
) -> Result<Created<ProductResponse>> {
    Ok(Created::new(service.create(params).await?.into()))
}
```

Short as they are, these handlers already handle every case of the two endpoints:

- The `{id}` segment reaches `show` as an `i64`, because its handler asks for a `Path<i64>`.
- An invalid body never reaches `create`: the client receives a `422` that lists every wrong field.
- `CreateParams` holds only the fields it declares, so an unexpected field never reaches the storage.
- `Created` answers `201` with the `Location` of the new product.
- The response is wrapped in `{"data": ...}`, and a product that does not exist becomes a `404` problem details
  response.

## Adding an endpoint

A product is published once. That rule belongs to the model, which changes, or refuses:

```rust
// src/products/product.rs

impl Product {
    /// Publishes the product. A product is published once: the API answers 409 to the second time.
    pub(crate) fn publish(&mut self) -> Result<(), StoreError> {
        if self.published {
            return Err(StoreError::refused("The product is already published."));
        }

        self.published = true;
        Ok(())
    }
}
```

The service applies the rule to the stored row, in one step:

```rust
// src/products/service.rs

/// Publishes the product.
pub(crate) async fn publish(&self, id: i64) -> Result<Product, StoreError> {
    Ok(self.table.change(id, Product::publish).await?)
}
```

The handler answers the product:

```rust
// src/products/handlers.rs

/// Publishes a product, once: the second time answers 409.
pub(crate) async fn publish(
    State(service): State<ProductService>,
    Path(id): Path<i64>,
) -> Result<Resource<ProductResponse>> {
    Ok(Resource(service.publish(id).await?.into()))
}
```

And the route joins the list of `src/products/routes.rs`:

```rust
post("/products/{id}/publish", handlers::publish).summary("Publish a product"),
```

The first `POST /v1/products/1/publish` answers `200` with the product, the second one `409` with the message of the
rule. [Models and tables](./tables#business-rules) says more about `change`.

## Testing the endpoint

`make resource` wrote the tests of the first five endpoints. Add a test for your endpoint to
`tests/feature/products.rs`:

```rust
#[tokio::test]
async fn publishes_a_product_once() -> Test {
    let client = Client::new(app::api).await?;
    client.post("/v1/products", &json!({ "name": "Lamp", "price": 49.9, "published": false })).await?;

    let first = client.post("/v1/products/1/publish", &json!({})).await?;
    let second = client.post("/v1/products/1/publish", &json!({})).await?;

    assert_eq!((first.status(), second.status()), (StatusCode::OK, StatusCode::CONFLICT));
    Ok(())
}
```

Then run the checks of the project:

```bash
orbel check
```

When the command passes, your endpoint is done.
