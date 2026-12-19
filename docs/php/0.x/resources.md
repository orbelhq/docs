# Resources in one line

To prototype an API, one line declares a whole resource: list, show, create, update and delete.

```php
// routes/v1.php
$router->resource('products', [
    'name' => 'required|string|max:120',
    'price' => 'required|integer|min:0',
]);
```

| Route | Action | Answer |
| --- | --- | --- |
| `GET /v1/products` | `index` | `200`, paginated (`?page=2&per_page=20`) |
| `GET /v1/products/{id}` | `show` | `200`, or `404` |
| `POST /v1/products` | `store` | `201`, validated by the rules |
| `PATCH /v1/products/{id}` | `update` | `200`, same rules but every field optional |
| `DELETE /v1/products/{id}` | `destroy` | `204`, or `404` |

Rows are stored in `storage/data/products.json`, with an `id`. A third argument keeps only some actions,
for a read-only API: `$router->resource('products', $rules, ['index', 'show'])`.

`->mcp()` exposes the actions as MCP tools, all of them or a list:
`$router->resource('products', $rules)->mcp(['index', 'show'])`.

## When the resource grows

Once it needs business logic, generate a real domain with the same fields and replace the line with
classic routes:

```bash
./orbel make:resource Product name:string price:int
```

See [Your first endpoint](./first-endpoint).
