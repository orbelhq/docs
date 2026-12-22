---
name: orbel-go
description: Build a JSON API in Go with the Orbel framework. Use to create an Orbel Go project, add endpoints to one, or answer questions about Orbel for Go.
---

# Orbel for Go

Orbel is an API-first framework for JSON APIs. The typed handler of a route gives its input and its output, and Orbel
derives validation, RFC 9457 errors, the OpenAPI document and MCP tools from it.

## Create a project

With the `orbel` command (install it from https://orbelhq.com/go/1.x/installation.md):

```bash
orbel new my-api --lang=go
cd my-api
orbel serve
```

Without it, clone https://github.com/orbelhq/go, copy `.env.example` to `.env` and run `go run ./cmd/orbel serve`.
Orbel for Go needs Go 1.26.12 or later. The API answers on http://localhost:8000.

## Work in a project

1. Read `AGENTS.md` at the root of the project: it holds the rules of the code. Its recipes are in `.ai/skills`, one
   per task.
2. Put the input struct and the use case in the `application` package of the domain, the model in `domain`, the
   handler in `interfaces`, and the route in `routes`.
3. Write the tests of each endpoint next to its handler.
4. Run `orbel check -json` and fix the cause of each failure, never the check. The work is done when it passes; it
   needs golangci-lint.

Flags come before the arguments. `orbel routes -json` lists the routes, and `orbel mcp` serves the routes, the
OpenAPI document and the checks as MCP tools.

## Read the documentation

Every page of the guide is Markdown: add `.md` to its URL. Start with the page of the task:

- First endpoint, from the input to the test: https://orbelhq.com/go/1.x/first-endpoint.md
- Routes: https://orbelhq.com/go/1.x/routing.md
- Validation rules: https://orbelhq.com/go/1.x/validation.md
- Services and tables: https://orbelhq.com/go/1.x/services.md
- Sessions and protected endpoints: https://orbelhq.com/go/1.x/sessions.md
- Every other page: https://orbelhq.com/llms.txt
