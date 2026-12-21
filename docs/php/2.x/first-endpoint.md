# Your first endpoint

## Introduction

An endpoint in Orbel is made of one route, one controller method and one test. This page walks you through
adding a `products` domain to a new project, with `GET /v1/products/{id}` to read a product and `POST /v1/products`
to create one. Along the way, you will see what Orbel does for you at each step.

## Creating the domain

The `make:resource` command writes a whole domain from the fields of its model. Each field is a name and a type:

```bash
orbel make:resource Product name:string price:int
```

The command writes the five files of the `src/Products` module, all named after the model:

| File | Role |
| --- | --- |
| `Product.php` | The model: a `#[Model]` class with public properties |
| `Products.php` | The façade: one method per use case, the entry of the module |
| `Application/ProductRepository.php` | Reads and writes products, in `storage/data/products.json` for a start |
| `Interface/ProductResource.php` | The JSON shape of a product: the public contract of the API |
| `Interface/ProductController.php` | The endpoints |

Add the module to the map of `phpstan.neon.dist`, so that `orbel check` knows it, as
[Directory structure](./structure#modules) shows:

```yaml
parameters:
    orbel:
        modules:
            App\Users: []
            App\Products: []
```

## Declaring the routes

The command also prints the routes of the domain. Copy the ones you want into the function of `routes/v1.php`:

```php
<?php

declare(strict_types=1);

use App\Products\Interface\ProductController;
use Orbel\Routing\Router;

return static function (Router $router): void {
    $router->get('/products/{id}', [ProductController::class, 'show'])
        ->summary('Show a product');

    $router->post('/products', [ProductController::class, 'store'])
        ->summary('Create a product')
        ->rules([
            'name' => 'required|string|max:120',
            'price' => 'required|integer|min:0',
        ]);
};
```

The `rules` of the `POST` route are the contract of its body. To learn every option of a route, see
[Routing](./routing).

## Reading the controller

The generated controller holds one method per endpoint, and each one goes through the `Products` façade. Each
method is a single line:

```php
final readonly class ProductController
{
    public function __construct(private Products $products) {}

    public function show(int $id): ProductResource
    {
        return ProductResource::make($this->products->find($id));
    }

    public function store(Input $input): ProductResource
    {
        return ProductResource::make($this->products->create($input));
    }
}
```

Short as it is, this controller already handles every case of the two endpoints:

- The `{id}` segment reaches `show` as an `int`, and the container injects the `Products` façade.
- An invalid body never reaches `store`: the client receives a `422` that lists every failing field.
- `Input` holds only the fields declared in `rules`, so an unexpected field never reaches the storage.
- The resource is wrapped in `{"data": ...}`, and a product that does not exist becomes a `404` problem details
  response.

## Testing the endpoints

Finally, create the test file of the domain:

```bash
orbel make:test Product
```

Write a case for each endpoint in `tests/Feature/ProductsTest.php`, as [Testing](./testing) shows, then run the
checks of the project:

```bash
orbel check
```

When the command passes, your endpoints are done.
