# Your first endpoint

An endpoint is one line in a routes file, one controller method and one test. This page adds
`GET /v1/products/{id}` and `POST /v1/products`.

## 1. Create the domain

```bash
orbel make:resource Product name:string price:int
```

It writes `src/Products/` with four files, all named after the model:

| File | Role |
| --- | --- |
| `Product.php` | The model: a `final readonly` class with public properties |
| `ProductRepository.php` | Reads and writes products (in `storage/data/products.json` for a start) |
| `ProductResource.php` | The JSON shape of a product: the public contract of the API |
| `ProductController.php` | The endpoints |

## 2. Declare the routes

The command prints the routes to add. Put them in `routes/v1.php`:

```php
use App\Products\ProductController;

$router->get('/products/{id:int}', [ProductController::class, 'show'])
    ->summary('Show a product');

$router->post('/products', [ProductController::class, 'store'])
    ->summary('Create a product')
    ->rules([
        'name' => 'required|string|max:120',
        'price' => 'required|integer|min:0',
    ]);
```

## 3. Read the controller

```php
final readonly class ProductController
{
    public function __construct(private ProductRepository $products) {}

    public function show(int $id): ProductResource
    {
        $product = $this->products->find($id)
            ?? throw new HttpException(404, "No product $id.");

        return ProductResource::make($product);
    }

    public function store(Input $input): ResponseInterface
    {
        $product = $this->products->create($input->all());

        return Json::created(ProductResource::make($product));
    }
}
```

What Orbel does for you:

- `{id:int}` reaches `show()` as an `int`, and `ProductRepository` is injected by the container.
- An invalid body never reaches `store()`: the client gets a `422` listing every failing field.
- `Input` holds only the fields declared in `->rules()`.
- The resource is wrapped in `{"data": ...}`; a `404` becomes a problem details response.

## 4. Test it

```bash
orbel make:test Product
```

Write each case in `tests/Feature/ProductsTest.php` (see [Testing](./testing)), then run `orbel check`.
