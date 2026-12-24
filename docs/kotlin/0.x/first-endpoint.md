# Your first endpoint

## Introduction

An endpoint in Orbel is made of a route, a method of a controller and a test. This page walks you through
adding a `products` domain to a new project, with its five endpoints, then a sixth one that applies a business rule.
Along the way, you will see what Orbel does for you at each step.

## Creating the domain

The `make resource` command writes a whole domain from the fields of its model. Each field is a name and a type:

```bash
orbel make resource Product name:string price:number published:boolean
orbel migrate
```

> [!NOTE]
> If your project already has the `Product` of the [installation](./installation#creating-the-project), start from a new
> project: the command never writes over a domain.

A field is a `string`, an `email`, a `url`, a `uuid`, a `datetime`, an `integer`, a `number` or a `boolean`.
The first command writes the folder `src/main/kotlin/products`, with one file per role:

| File | Role |
| --- | --- |
| `ProductRoutes.kt` | The list of the endpoints |
| `ProductController.kt` | What answers each endpoint |
| `ProductParams.kt` | What a client sends, with its rules |
| `ProductResponse.kt` | The JSON of a product: the public contract of the API |
| `ProductService.kt` | The use cases: list, find, create, update, delete |
| `Product.kt` | The model: what is stored |

It also writes the migration of the table, `database/migrations/0001_create_products.sql`, which `orbel migrate`
applies, and the tests, `tests/feature/products/ProductTest.kt`, and it adds the domain to the last version of the
API, in `bootstrap/Routes.kt`:

```kotlin
app.version(
    1,
    productRoutes(app),
)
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

`CreateProductParams` lists the fields that a client sends, each with its rules. The command cannot guess the bounds of
a price, so add them:

```kotlin
/** What a request that creates a product must give. */
@Serializable
data class CreateProductParams(
    @Min(1) @Max(255) val name: String,
    @Min(0) @Max(100_000) val price: Double,
    val published: Boolean,
)
```

`UpdateProductParams`, below it, has the same fields and rules, each with `null` as its default: a change sends only the
fields that it changes. Give its price the same bounds.

### The controller

Each method of the controller answers one endpoint, and calls one method of the service:

```kotlin
suspend fun show(id: ProductId): ProductResponse = service.find(id).toResponse()

/** Answers 201, with the location of what was created. */
suspend fun create(params: CreateProductParams): Created<ProductResponse> {
    val product = service.create(params)
    return Created(product.toResponse())
}
```

Short as it is, this controller already handles every case of the two endpoints:

- The `{id:int}` segment reaches `show` as a `ProductId`, a class of its own, which nobody can mix up with the id of a
  user.
- An invalid body never reaches `create`: the client receives a `422` that lists every wrong field.
- `params` holds only the declared fields, so an unexpected field never reaches the storage.
- `Created` answers `201` with the `Location` of the new product.
- The answer is wrapped in `{"data": ...}`, with the fields of `ProductResponse` alone, and a product that does not
  exist becomes a `404` problem details response.

## Adding an endpoint

A product is published once. That rule belongs to the model. It gives the product as it becomes, or refuses. Add the
method in a body of the `data class`:

```kotlin
// src/main/kotlin/products/Product.kt

/** Shows the product to everyone. A product is published once. */
fun publish(): Product {
    if (published) throw Refusal("The product is already published.")
    return copy(published = true)
}
```

`Refusal` comes from `com.orbelhq.orbel.domain`. The service applies the rule to the stored row, in one step:

```kotlin
// src/main/kotlin/products/ProductService.kt

/** Publishes a product. */
suspend fun publish(id: ProductId): Product = table.update(id) { it.publish() }
```

The controller answers the product:

```kotlin
// src/main/kotlin/products/ProductController.kt

/** Publishes a product, once: the second time answers 409. */
suspend fun publish(id: ProductId): ProductResponse = service.publish(id).toResponse()
```

And the route joins the list of `ProductRoutes.kt`:

```kotlin
post("/products/{id:int}/publish") {
    summary = "Publish a product"
    handle(products::publish)
}
```

The first `POST /v1/products/1/publish` answers `200` with the product, the second one `409` with the message of the
rule. [Models and tables](./tables#business-rules) says more about `update`.

## Testing the endpoint

`make resource` wrote the tests of the first five endpoints. Its constants `PATH` and `SECOND` hold the path of the
products and the JSON of one that is not published, and its function `create` sends it. Add a test for your endpoint to
`ProductTest.kt`:

```kotlin
@Test
fun `publishes a product once`() =
    testApi(::api) { client ->
        create(client, SECOND)
        assertEquals(200, client.post("$PATH/1/publish", "").status)
        assertEquals(409, client.post("$PATH/1/publish", "").status)
    }
```

Then run the checks of the project:

```bash
orbel check
```

When the command passes, your endpoint is done.
