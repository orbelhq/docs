---
name: orbel-go
description: Build a JSON API in Go with the Orbel framework. Use to create an Orbel Go project, add endpoints to one, or answer questions about Orbel for Go.
---

# Orbel for Go

Orbel is an API-first framework for JSON APIs. The typed handler of a route gives its input and its output, and Orbel
derives validation, RFC 9457 errors, the OpenAPI document and MCP tools from it.

## Create a project

With the `orbel` command (install it from https://orbelhq.com/go/2.x/installation.md):

```bash
orbel new my-api --lang=go
cd my-api
orbel make resource Product name:string price:number
orbel migrate
orbel serve
```

Without it, clone https://github.com/orbelhq/go, copy `.env.example` to `.env` and run `go run ./cmd/orbel serve`.
Orbel for Go needs Go 1.26.12 or later. The API answers on http://localhost:8000. A new project is empty: `internal/`
holds the business domains and nothing else.

## Work in a project

1. Read `AGENTS.md` at the root of the project: it holds the rules of the code. Its recipes are in `.ai/skills`, one
   per task.
2. Create a domain with `orbel make resource Product name:string price:number`, then `orbel migrate`. It is the flat
   package `internal/products`, whose routes `bootstrap/routes.go` lists. What every domain shares is in
   `bootstrap/app.go`.
3. Write the tests of each endpoint in `tests/feature`.
4. Run `orbel check --json` and fix the cause of each failure, never the check. The work is done when it passes; it
   needs golangci-lint.

`orbel routes --json` lists the routes, and `orbel mcp` serves the routes, the OpenAPI document and the checks as MCP
tools.

## Read the documentation

Every page of the guide is Markdown: add `.md` to its URL. Start with the page of the task:

- First endpoint, from the model to the test: https://orbelhq.com/go/2.x/first-endpoint.md
- Routes: https://orbelhq.com/go/2.x/routing.md
- Validation rules: https://orbelhq.com/go/2.x/validation.md
- Models and tables: https://orbelhq.com/go/2.x/tables.md
- Rich domains, in layers: https://orbelhq.com/go/2.x/layers.md
- Sessions and protected endpoints: https://orbelhq.com/go/2.x/sessions.md
- Upgrading a project, version by version: https://orbelhq.com/go/2.x/upgrading.md
- Every other page: https://orbelhq.com/llms.txt

A project on Orbel 1.x follows https://orbelhq.com/go/1.x/installation.md and the pages next to it.
