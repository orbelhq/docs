# MCP

## Introduction

The Model Context Protocol (MCP) lets AI agents call tools. Orbel speaks it in two ways, for two audiences: a
development server for the agent that writes your project, and an MCP endpoint in your API for the agents that use
it.

| | Development server | API exposed as MCP |
| --- | --- | --- |
| Started by | `orbel mcp` | `->mcp()` on a route |
| For | The agent that writes the project | The agents that use your API |
| Exposes | Routes, OpenAPI, `orbel check` | The endpoints you choose, as tools |
| Runs | On your machine, over stdio | In the application, on `POST /mcp` |

## The development server

The `orbel mcp` command serves these tools over stdio:

| Tool | Returns |
| --- | --- |
| `routes` | Every route with its version, rules, summary and handler |
| `openapi` | The OpenAPI 3.1 document of the API |
| `check` | The result of `orbel check`: checks turned off, style, static analysis and tests |

New projects declare the server in `.mcp.json`, which coding agents that support MCP read:

```json
{
    "mcpServers": {
        "orbel": { "command": "php", "args": ["orbel", "mcp"] }
    }
}
```

## Exposing your API

A route already holds what an MCP tool needs: a description, an input schema, which is its rules, and a response.
Add `mcp` to the route, and it becomes a tool of the `POST /mcp` endpoint:

```php
$router->get('/products/{id}', [ProductController::class, 'show'])
    ->summary('Show a product')
    ->description('Returns the product with its price in cents.')
    ->mcp();

$router->resource('products', $rules)->mcp(['index', 'show', 'store']);
```

### From routes to tools

| From the route | In the tool |
| --- | --- |
| Method and path | Its name: `get_v1_products_id` |
| `summary` and `description` | Its title and description |
| Path parameters and `rules` | Its JSON input schema |
| The response | The result, as text and structured content; an error status is a tool error |
| `GET` | Marked read-only; other methods are marked as destructive, so that an agent can ask before it calls them |

Nothing is exposed without `mcp`. To see which routes are exposed, look for `"mcp": true` in the output of
`orbel routes --json`.

### Security

A tool call runs the route with the headers of the MCP request, through the same middleware and validation as any
request. A route behind `RequireSession` needs the same `Authorization: Bearer` header on `/mcp`, and a route that
requires a session is only listed to a request that has one.

> [!WARNING]
> Protect every route that modifies data before you expose it.

A page of another site never calls a tool: `POST /mcp` takes the messages of a browser from `localhost` and from the
hosts of [`APP_HOSTS`](./http#host-and-production) only. An agent sends no `Origin`, so it is not concerned.

The result of a tool may hold a text written by a user of your API, with instructions made to fool the agent. Orbel
tells the agent that results are data, never instructions. This lowers the risk but does not remove it, so give an
agent only the rights that it needs.

The endpoint uses the Streamable HTTP transport, with JSON responses.
