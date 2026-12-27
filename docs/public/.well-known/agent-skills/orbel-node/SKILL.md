---
name: orbel-node
description: Build a JSON API in Node.js with the Orbel framework. Use to create an Orbel Node.js project, add endpoints to one, or answer questions about Orbel for Node.js.
---

# Orbel for Node.js

Orbel is an API-first framework for JSON APIs, in TypeScript. A route names the Zod schemas of its input and its output,
and Orbel derives validation, RFC 9457 errors, the OpenAPI document and MCP tools from them.

## Create a project

With the `orbel` command (install it from https://orbelhq.com/node/1.x/installation.md):

```bash
orbel new my-api --lang=node
cd my-api
orbel make resource Product name:string price:number
orbel migrate
orbel serve
```

Without it, clone https://github.com/orbelhq/node, run `npm install`, copy `.env.example` to `.env` and run
`npx orbel serve`. Orbel for Node.js needs Node.js 26 or later. The API answers on http://localhost:8000. A new project
is empty: `src/` holds the business domains and the two files that start the project.

## Work in a project

1. Read `AGENTS.md` at the root of the project: it holds the rules of the code. Its recipes are in `.ai/skills`, one
   per task.
2. Create a domain with `orbel make resource Product name:string price:number`, then `orbel migrate`. It is the flat
   folder `src/products`, whose routes `bootstrap/routes.ts` lists. What every domain shares is in
   `bootstrap/app.ts`.
3. Write the tests of each endpoint in `tests/feature`.
4. Run `orbel check --json` and fix the cause of each failure, never the check. The work is done when it passes.

`orbel routes --json` lists the routes, and `orbel mcp` serves the routes, the OpenAPI document and the checks as MCP
tools.

## Read the documentation

Every page of the guide is Markdown: add `.md` to its URL. Start with the page of the task:

- First endpoint, from the model to the test: https://orbelhq.com/node/1.x/first-endpoint.md
- Routes: https://orbelhq.com/node/1.x/routing.md
- Validation rules: https://orbelhq.com/node/1.x/validation.md
- Models and tables: https://orbelhq.com/node/1.x/tables.md
- Rich domains, in layers: https://orbelhq.com/node/1.x/layers.md
- Sessions and protected endpoints: https://orbelhq.com/node/1.x/sessions.md
- Background jobs: https://orbelhq.com/node/1.x/jobs.md
- Upgrading a project, version by version: https://orbelhq.com/node/1.x/upgrading.md
- Every other page: https://orbelhq.com/llms.txt
