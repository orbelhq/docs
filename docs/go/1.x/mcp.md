# MCP

Orbel speaks the Model Context Protocol twice: for the agents that write your project, and for the agents that
use your API.

## While you code

`.mcp.json` starts the development server of the project:

```json
{"mcpServers": {"orbel": {"command": "go", "args": ["run", "./cmd/orbel", "mcp"]}}}
```

It is a stdio server with three tools that answer JSON: `routes`, `openapi` and `check`. An agent reads the real
state of the API instead of guessing it from files.

## In your API

`.MCP()` makes a route a tool of `POST /mcp`:

```go
orbel.Get(r, "/products", product.List).Summary("List the products").MCP()
```

The tool is named after the route, `get_v1_products`, with the path parameters and the fields of the input as
its input schema. A call runs through the same middlewares, validation, session and handler as an HTTP request.
A tool of a route with `.RequireSession()` is listed only to a request that has a session.

`POST /mcp` takes `application/json` only, and refuses a request from a foreign `Origin`. Expose only what an
agent should do.
