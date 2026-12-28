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

A field is a `string`, an `email`, a `url`, a `uuid`, a `date`, a `datetime`, an `integer`, a `number` or a `boolean`.
The first command writes the folder `src/Products`, with one file per role:

| File | Role |
| --- | --- |
| `ProductRoutes.php` | The list of the endpoints |
| `ProductController.php` | What answers each endpoint |
| `CreateProductParams.php`, `UpdateProductParams.php`, `ListProductsParams.php` | What a client sends, with its rules |
| `ProductResponse.php` | The JSON of a product: the public contract of the API |
| `ProductService.php` | The use cases: list, find, create, update, delete |
| `Product.php` | The model: what is stored, with the attributes of Doctrine |

It also writes the migration of the table, `database/migrations/0001_create_products.sql`, which `orbel migrate` applies,
and the test `tests/Feature/ProductsTest.php`. Orbel finds `ProductRoutes` and serves it: no file lists the domains.

The five endpoints answer at once, under `/v1/products`:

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

`CreateProductParams` lists the fields that a client sends. The type of a property and its attributes are the rules of the
field. The command cannot guess the bounds of a price, so add them:

```php
class CreateProductParams extends Params
{
    #[Min(1), Max(255)]
    public string $name;

    #[Min(0), Max(100_000)]
    public float $price;

    public bool $published;
}
```

### The controller

Each method of the controller answers one endpoint, and calls one method of the service:

```php
final readonly class ProductController
{
    public function __construct(private ProductService $service) {}

    public function show(int $id): ProductResponse
    {
        return ProductResponse::of($this->service->find($id));
    }

    public function create(CreateProductParams $params): Created
    {
        return new Created(ProductResponse::of($this->service->create($params)));
    }
}
```

Short as it is, this controller already handles every case of the two endpoints:

- The `{id:int}` segment reaches `show` as an `int`, and the container builds `ProductService`.
- An invalid body never reaches `create`: the client receives a `422` that lists every wrong field.
- `CreateProductParams` holds only the fields it declares, so an unexpected field never reaches the storage.
- `Created` answers `201` with the `Location` of the new product.
- The response is wrapped in `{"data": ...}`, and a product that does not exist becomes a `404` problem details
  response.

## Adding an endpoint

A product is published once. That rule belongs to the model, which changes its field, or refuses:

```php
// src/Products/Product.php
public function publish(): void
{
    if ($this->published) {
        throw new RefusedException('The product is already published.');
    }

    $this->published = true;
}
```

The service reads the stored row in a transaction, with `held`, which the command wrote, and applies the rule:

```php
// src/Products/ProductService.php
public function publish(int $id): Product
{
    return $this->entities->transaction(static function (EntityManagerInterface $store) use ($id): Product {
        $product = self::held($store, $id, null);
        $product->publish();

        return $product;
    });
}
```

The controller answers the product:

```php
// src/Products/ProductController.php
public function publish(int $id): ProductResponse
{
    return ProductResponse::of($this->service->publish($id));
}
```

And the route joins the list of `ProductRoutes::all()`:

```php
Route::post('/products/{id:int}/publish', [ProductController::class, 'publish'])
    ->summary('Publish a product'),
```

The first `POST /v1/products/1/publish` answers `200` with the product, the second one `409` with the message of the
rule. [Models and tables](./tables#business-rules) says more about the rules.

## Testing the endpoint

`make resource` wrote the tests of the first five endpoints. Each of them starts
with one product, `self::BODY`, so the next one has the id 2. Add a test for yours to `tests/Feature/ProductsTest.php`:

```php
public function testAProductIsPublishedOnce(): void
{
    $this->post(self::PATH, ['published' => false] + self::BODY)->assertCreated();

    $this->post(self::PATH . '/2/publish')->assertOk()->assertJsonPath('data.published', true);
    $this->post(self::PATH . '/2/publish')->assertStatus(409);
}
```

Then run the checks of the project:

```bash
orbel check
```

When the command passes, your endpoint is done.
