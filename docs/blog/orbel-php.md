---
lastUpdated: false
editLink: false
sidebar: false
aside: false
title: 'Orbel for PHP: describe the endpoint, write the logic'
description: A tour of the PHP framework for JSON APIs, from the first resource to a business rule, a test, a new version and a tool for AI agents.
date: 2026-12-21T19:00:00Z
category: Product
---

# Orbel for PHP: describe the endpoint, write the logic

Most of the code of a JSON API is not about the product. It checks the input, chooses a status code, shapes an error,
paginates a list and keeps the documentation in step with all of it. Orbel for PHP takes that part. You describe an
endpoint where you declare its route, and you write the logic that only your project has.

This post builds a small products API with Orbel 2.0, from an empty project to a tested business rule.

## Create the project

With PHP 8.4 or later, Composer and Docker installed, the [`orbel` command](/blog/orbel-command) creates a project
and starts it:

```bash
orbel new my-api
cd my-api
orbel up
```

The API answers on `http://localhost:8000`. The containers come from [Capsule](/blog/capsule). Without Docker,
`orbel serve` runs the API on the built-in server of PHP.

## Start with one line

To explore an idea, you need endpoints before you need classes. In `routes/v1.php`, one call declares a whole
resource:

```php
use Orbel\Routing\Router;

return static function (Router $router): void {
    $router->resource('products', [
        'name' => 'required|string|max:120',
        'price' => 'required|integer|min:0',
    ]);
};
```

You can now list, show, create, change and delete products under `/v1/products`. The input is validated, the list is
paginated, filtered and sorted, and the rows are stored in a JSON file. There is no database to install and no model to
write, which leaves you free to change the fields ten times in an afternoon.

## Turn it into code when it needs logic

At some point a product gets a rule of its own. The `make:resource` command writes the classes of the domain in
`src/Products`:

```bash
orbel make:resource Product name:string price:int published:bool
```

```text
src/Products/
├── Product.php                 the model
├── Products.php                what the API does with products
├── Application/
│   └── ProductRepository.php   reads and writes the rows
└── Interface/
    ├── ProductController.php   one method per endpoint
    └── ProductResource.php     the JSON that the API promises
```

`Products` is the door of the domain. The controller goes through it, and so does any other domain that needs
products. Nothing else touches the repository, so there is one place to look for a rule.

The command also prints the routes to paste in `routes/v1.php`, in place of the `resource` line. If the fields are
already right, `orbel make:resource Product --eject` starts from the rules of that line instead.

One line is left to write. In `phpstan.neon.dist`, declare the new domain and the domains it may use, none for now:

```neon
orbel:
    modules:
        App\Users: []
        App\Products: []
```

From then on, the checks of the project refuse a dependency that is not in this list.

## The route holds the contract

Here is the route that creates a product, with stricter rules:

```php
$router->post('/products', [ProductController::class, 'store'])
    ->summary('Create a product')
    ->rules([
        'name' => 'required|string|max:120|unique:products',
        'price' => 'required|integer|min:0',
    ]);
```

These few lines are the only description of the endpoint. Orbel reads them to validate the requests, to write the
OpenAPI document and to tell an AI agent what the endpoint expects. When a request breaks the rules, the client gets
every problem at once, and your controller is never called:

```json
{
  "type": "about:blank",
  "title": "Unprocessable Content",
  "status": 422,
  "detail": "The request is invalid.",
  "errors": {
    "name": ["The name field is already taken."],
    "price": ["The price field must be an integer."]
  }
}
```

The rules also decide what gets in. `published` is not in the list, so a client that sends it changes nothing: the
field never reaches your code. A new product starts unpublished, and `Products` is where you say so:

```php
public function create(Input $input): Product
{
    return $this->repository->create([...$input->all(), 'published' => false]);
}
```

The model itself only lists its fields. It knows nothing about JSON or storage:

```php
#[Model]
final readonly class Product
{
    public int $id;

    public string $name;

    public int $price;

    public bool $published;
}
```

## Write the business rule

A product can be published once. This rule belongs to your API, so it is the part you write, in `Products`:

```php
public function publish(int $id): Product
{
    if ($this->repository->get($id)->published) {
        throw new HttpException(409, 'This product is already published.');
    }

    return $this->repository->update($id, ['published' => true]);
}
```

The controller calls it and shapes the answer:

```php
public function publish(int $id): ProductResource
{
    return ProductResource::make($this->products->publish($id));
}
```

Add the route next to the others:

```php
$router->post('/products/{id}/publish', [ProductController::class, 'publish'])
    ->summary('Publish a product');
```

The code only holds the rule, because the rest is already covered:

- `{id}` matches digits only and arrives as an `int`.
- `get` answers `404` by itself when the product does not exist.
- The exception becomes a `409` in the format of [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457), like every
  other error of the API.
- `ProductResource` decides which fields go out, so the model can change without breaking a client.

A second call to the endpoint shows the result:

```json
{
  "type": "about:blank",
  "title": "Conflict",
  "status": 409,
  "detail": "This product is already published."
}
```

## Test it without a server

A test sends requests to the application in memory. Each one starts with an empty storage, so the tests never depend
on each other:

```php
public function testAProductIsPublishedOnce(): void
{
    $this->post('/v1/products', ['name' => 'Keyboard', 'price' => 8900])->assertCreated();

    $this->post('/v1/products/1/publish')->assertJsonPath('data.published', true);
    $this->post('/v1/products/1/publish')->assertStatus(409);
}
```

Then one command gives the verdict on the whole project:

```bash
orbel check
```

It runs the code style, PHPStan at its strictest level and the tests, and it fails when a comment or a setting turns
one of them off. The continuous integration of a new project runs the same command, so the answer is the same on your
machine and on the server.

## Documentation that follows the code

On your machine, set `APP_DEBUG=true` in `.env`, start the API again and open `http://localhost:8000/docs`. The page
lists every endpoint with its fields and its responses, and sends real requests. It reads the OpenAPI 3.1 document
that Orbel builds from your routes, and `orbel openapi --output=openapi.json` writes that document to a file for your
clients.

The work can also start from the other side. Agree on an OpenAPI document with the people who will use the API, then let
Orbel write the domains and the routes from it:

```bash
orbel make:api openapi.json
```

## From JSON files to SQL

When the data outgrows a file, set `STORAGE_DRIVER=database` in `.env` and the repositories read SQL tables instead.
Orbel works with SQLite, MySQL, MariaDB and PostgreSQL. The rest of the code keeps the same calls.

Migrations are plain `.sql` files, and `Database` runs the queries you write, with their values sent as parameters:

```php
$rows = $this->db->select(
    'SELECT * FROM products WHERE price <= :max',
    ['max' => $max],
);
```

There is no query builder to learn and no query you did not ask for.

## Change the API without breaking it

Each version of the API is its own routes file. When a change would break a client, start the next version:

```bash
orbel version:new
orbel version:deprecate 1 --sunset=2027-07-01
```

`/v2` starts as a copy of `/v1`, and both answer. From then on, each response of `/v1` carries the `Deprecation` and
`Sunset` headers, so your clients know how long they have.

## Ready for AI agents, on both sides

A coding agent works better with clear rules than with a long prompt. A new project gives it an `AGENTS.md` file, a
recipe for each common task and `orbel mcp`, a local server that lets it read the real routes and run the checks.

Your API can serve agents too. Add `->mcp()` to a route, and it becomes a tool on `POST /mcp`:

```php
$router->get('/products/{id}', [ProductController::class, 'show'])
    ->summary('Show a product')
    ->mcp();
```

Nothing is exposed without that call, and a tool goes through the same middleware and validation as a request.

## Get started

Orbel for PHP is open source, under the MIT license. The 2.x line gets bug fixes until June 21, 2028 and security
fixes until December 21, 2028.

- [Install Orbel](/php/1.x/installation) and create a project.
- [Write your first endpoint](/php/1.x/first-endpoint), step by step.
- Read the code of the [framework](https://github.com/orbelhq/php-framework) and of the
  [project template](https://github.com/orbelhq/php).

If you write Go, the same ideas have [their own version](/blog/orbel-go).
