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

The command writes the `src/Products` module, a façade and four layers, all named after the model, and the routes
of the domain:

| File | Role |
| --- | --- |
| `Products.php` | The façade: what other modules may call, `find()` for a start |
| `Interface/ProductController.php` | The endpoints, and the rules of their input as constants |
| `Interface/ProductResource.php` | The JSON shape of a product: the public contract of the API |
| `Application/ProductService.php` | The use cases: list, find, create, change, delete |
| `Domain/Product.php` | The model: a `#[Model]` class with public properties |
| `Infrastructure/ProductRepository.php` | Reads and writes products, in `storage/data/products.json` for a start |
| `Interface/ProductRoutes.php` | The routes of the domain, which the façade gives as `Products::routes()` |

The command also lists the domain in the last version of the API, in `routes/api.php`, and writes its test,
`tests/Feature/ProductsTest.php`.

`orbel check` holds the layers of the new module at once. Add its line to the map of `phpstan.neon.dist` too, with the
modules it may use, as [Directory structure](./structure#modules) shows:

```yaml
parameters:
    orbel:
        modules:
            App\Users: []
            App\Products: []
```

## Declaring the routes

The routes of the domain are in `src/Products/Interface/ProductRoutes.php`, in its `Interface` layer. Remove the
ones you do not want:

```php
<?php

declare(strict_types=1);

namespace App\Products\Interface;

use Orbel\Routing\Router;

final class ProductRoutes
{
    public static function register(Router $router): void
    {
        $controller = ProductController::class;
        $path = '/products';
        $router->get($path, [$controller, 'index'])
            ->summary('List the products')
            ->rules(ProductController::INDEX);

        $router->get($path . '/{id}', [$controller, 'show'])
            ->summary('Show a product');

        $router->post($path, [$controller, 'store'])
            ->summary('Create a product')
            ->rules(ProductController::STORE);

        $router->patch($path . '/{id}', [$controller, 'update'])
            ->summary('Change a product')
            ->rules(ProductController::UPDATE);

        $router->delete($path . '/{id}', [$controller, 'destroy'])
            ->summary('Delete a product');
    }
}
```

The façade gives them, and `routes/api.php` lists them in version 1, one line per domain:

```php
$v1 = [
    Users::routes(...),
    Products::routes(...),
];

return static function (Router $router) use ($v1): void {
    $router->version(1, ...$v1);
};
```

The rules of the `POST` route, `ProductController::STORE`, are the contract of its body. To learn every option of
a route, see [Routing](./routing).

## Reading the controller

The generated controller holds one method per endpoint, and each one calls a use case of `ProductService`. Each
method is a single line:

```php
final readonly class ProductController
{
    /** The fields of store(). */
    public const array STORE = ['name' => 'required|string', 'price' => 'required|integer'];

    public function __construct(private ProductService $service) {}

    public function show(int $id): ProductResource
    {
        return ProductResource::make($this->service->find($id));
    }

    public function store(Input $input): ProductResource
    {
        return ProductResource::make($this->service->create($input));
    }
}
```

Short as it is, this controller already handles every case of the two endpoints:

- The `{id}` segment reaches `show` as an `int`, and the container injects `ProductService`.
- An invalid body never reaches `store`: the client receives a `422` that lists every failing field.
- `Input` holds only the fields declared in `rules`, so an unexpected field never reaches the storage.
- The resource is wrapped in `{"data": ...}`, and a product that does not exist becomes a `404` problem details
  response.

## Testing the endpoints

`make:resource` wrote `tests/Feature/ProductsTest.php`: its list is served, and an empty body is refused. Add a case
for each endpoint, as [Testing](./testing) shows, then run the checks of the project:

```bash
orbel check
```

When the command passes, your endpoints are done.
