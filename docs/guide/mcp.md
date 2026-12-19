# MCP

Orbel speaks the Model Context Protocol in two ways, for two audiences.

| | Development server | API exposed as MCP |
| --- | --- | --- |
| Started by | `./orbel mcp` | `->mcp()` on a route |
| For | The agent that writes the project | The agents that use your API |
| Exposes | Routes, OpenAPI, `orbel check` | The endpoints you choose, as tools |
| Runs | On your machine, over stdio | In the application, on `POST /mcp` |

## The development server

`./orbel mcp` serves these tools over stdio:

| Tool | Returns |
| --- | --- |
| `list-routes` | Every route with its version, rules, summary and handler |
| `openapi` | The OpenAPI 3.1 document of the API |
| `run-check` | The result of `orbel check`: style, static analysis and tests |

New projects declare it in `.mcp.json`, read by coding agents that support MCP:

```json
{
    "mcpServers": {
        "orbel": { "command": "php", "args": ["orbel", "mcp"] }
    }
}
```

## Expose your API

A route already holds what an MCP tool needs: a description, an input schema (its rules) and a
response. Add `->mcp()` and the route becomes a tool of the endpoint `POST /mcp`:

```php
$router->get('/products/{id:int}', [ProductController::class, 'show'])
    ->summary('Show a product')
    ->description('Returns the product with its price in cents.')
    ->mcp();

$router->resource('products', $rules)->mcp(['index', 'show', 'store']);
```

| From the route | In the tool |
| --- | --- |
| Method and path | Its name: `get_v1_products_id` |
| `->summary()`, `->description()` | Its title and description |
| Path parameters and `->rules()` | Its JSON input schema |
| The response | The result, as text and structured content; an error status is a tool error |
| `GET` | Marked read-only; other methods are marked as modifying data |

Nothing is exposed without `->mcp()`. A call runs the route with the headers of the MCP request,
through the same middleware and validation as any request: a route behind `RequireSession` needs the
same `Authorization: Bearer` header on `/mcp`. Protect every route that modifies data.

The endpoint uses the Streamable HTTP transport with JSON responses. `./orbel routes --json` shows
which routes are exposed (`"mcp": true`).
