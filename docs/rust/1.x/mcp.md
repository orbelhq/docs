# MCP

## Introduction

The Model Context Protocol (MCP) lets AI agents call tools. Orbel speaks it in two ways, for two audiences: a
development server for the agent that writes your project, and an MCP endpoint in your API for the agents that use
it.

| | Development server | API exposed as MCP |
| --- | --- | --- |
| Started by | `orbel mcp` | `.mcp()` on a route |
| For | The agent that writes the project | The agents that use your API |
| Exposes | Routes, OpenAPI, `orbel check` | The endpoints you choose, as tools |
| Runs | On your machine, over stdio | In the application, on `POST /mcp` |

## The development server

The `orbel mcp` command serves these tools over stdio:

| Tool | Returns |
| --- | --- |
| `routes` | Every route with its version, input, summary and handler |
| `openapi` | The OpenAPI 3.1 document of the API |
| `check` | The result of `orbel check`: format, strict rules, Clippy, documentation, tests and audit |

New projects declare the server in `.mcp.json`, which coding agents that support MCP read:

```json
{
    "mcpServers": {
        "orbel": {
            "command": "cargo",
            "args": ["run", "--quiet", "--bin", "orbel", "--", "mcp"]
        }
    }
}
```

> [!NOTE]
> The server describes the code that was compiled when it started. Start it again after a change.

## Exposing your API

A route already holds what an MCP tool needs: a summary, an input schema, which is its params, and a response.
First, enable the feature `mcp` of
`orbel` in `Cargo.toml`:

```toml
orbel = { version = "=1.0.0", features = ["docs", "mcp"] }
```

Then add `mcp` to a route, and it becomes a tool of the `POST /mcp` endpoint:

```rust
get("/products/{id}", handlers::show).summary("Show a product, with its name and its price").mcp(),
```

An [idempotent](./idempotency) route cannot be a tool: the API does not start.

### From routes to tools

| From the route | In the tool |
| --- | --- |
| Method and path | Its name: `get_v1_products_id` |
| `summary` | Its description |
| Path parameters and params | Its JSON input schema |
| The response | The result, as text and structured content; an error status is a tool error |
| `GET` | Marked read-only; other methods are marked as destructive, so that an agent can ask before it calls them |

Nothing is exposed without `mcp`. To see which routes are exposed, look for `"tool":true` in the output of
`orbel routes --json`. The server has the name and the version of your API, `APP_NAME` and `APP_VERSION`.

### Security

A tool call runs the route with the headers of the MCP request, through the middleware of the route and of its groups,
and the same validation as any request. A route behind `require_session` needs the same `Authorization: Bearer` header
on `/mcp`, and is only listed to a request that has a valid one.

> [!WARNING]
> Protect every route that modifies data before you expose it.

The middleware of `App::layer` run around the message, whose path is `/mcp`, and not again for the route. Guard some of
the routes with a [group](./routing#route-groups), never by reading their path in such a middleware.

A page of another site never calls a tool: `POST /mcp` takes the messages of a browser from the API's own host only,
which is `localhost` or one of [`APP_HOSTS`](./http#host-and-production). An agent sends no `Origin`, so it is not
concerned.

The result of a tool may hold a text written by a user of your API, with instructions made to fool the agent. Orbel
tells the agent that results are data, never instructions. This lowers the risk but does not remove it, so give an
agent only the rights that it needs.

The endpoint uses the Streamable HTTP transport, with JSON responses.
