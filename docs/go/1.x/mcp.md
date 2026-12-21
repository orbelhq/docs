# MCP

## Introduction

The Model Context Protocol (MCP) lets AI agents call tools. Orbel speaks it in two ways, for two audiences: a
development server for the agents that write your project, and an MCP endpoint in your API for the agents that use
it.

## The development server

The `.mcp.json` file of a project starts its development server:

```json
{"mcpServers": {"orbel": {"command": "go", "args": ["run", "./cmd/orbel", "mcp"]}}}
```

It is a stdio server with three tools that answer JSON: `routes`, `openapi` and `check`. With them, an agent reads
the real state of the API instead of guessing it from the files.

## Exposing your API

The `MCP` method of a route makes it a tool of the `POST /mcp` endpoint:

```go
orbel.Get(r, "/products", product.List).Summary("List the products").MCP()
```

The tool is named after the route, `get_v1_products`. Its input schema holds the path parameters and the fields of
the input.

### Security

A tool call runs through the same middlewares, validation, session and handler as an HTTP request. The tool of a
route with `RequireSession()` is only listed to a request that has a session.

`POST /mcp` only accepts `application/json`, and refuses a request from a foreign `Origin`.

> [!WARNING]
> Expose only what an agent should be able to do.
