# Resources in one line

## Introduction

A resource with no business rule yet does not need a model, a repository or a controller. One function in the list of a
version, in `routes/api.php`, declares it whole, with its five endpoints: list, show, create, update and delete. When it needs business logic, one
command turns the line into a domain of your code.

## Declaring a resource

The `resource` method of the router accepts the name of the resource and the rules of its fields:

```php
$v1 = [
    Users::routes(...),
    static function (Router $router): void {
        $router->resource('products', [
            'name' => 'required|string|max:120',
            'price' => 'required|integer|min:0',
        ]);
    },
];
```

This single line declares the following routes:

| Route | Action | Answer |
| --- | --- | --- |
| `GET /v1/products` | `index` | `200`, paginated (`?page=2`), filtered and sorted (`?price=35&sort=-id`) |
| `GET /v1/products/{id}` | `show` | `200`, or `404` |
| `POST /v1/products` | `store` | `201`, validated by the rules |
| `PATCH /v1/products/{id}` | `update` | `200`, with the same rules but every field optional |
| `DELETE /v1/products/{id}` | `destroy` | `204`, or `404` |

### Partial resources

A third argument keeps only some of the actions, for a read-only API for example:

```php
$router->resource('products', $rules, ['index', 'show']);
```

### Exposing a resource to AI agents

The `mcp` method exposes the actions as [MCP](./mcp) tools, all of them or a list:

```php
$router->resource('products', $rules)->mcp(['index', 'show']);
```

## Storage

The rows are stored in `storage/data/products.json`, each with an `id`. With `STORAGE_DRIVER=database` in `.env`,
they go to the `products` table of the [database](./database) instead, which a migration creates with an integer
`id` primary key. The routes and the code do not change.

## When the resource grows

Once a resource needs business logic, turn the line into code with the `--eject` option:

```bash
orbel make:resource Product --eject
```

`src/Products` then gets its façade and its four layers, with the same five actions, built from the rules of the
resource, with its routes in `Interface/ProductRoutes.php`, and `routes/api.php` lists the domain. Delete the function of
the `resource` line: the application starts again once it is gone, and the new routes replace it. List the domain in each other
version that declared the resource. The rows stay where they are.

For a new domain, give the fields instead, as [Your first endpoint](./first-endpoint) shows:

```bash
orbel make:resource Product name:string price:int
```
