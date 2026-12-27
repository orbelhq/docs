---
name: orbel-php
description: Build a JSON API in PHP with the Orbel framework. Use to create an Orbel PHP project, add endpoints to one, or answer questions about Orbel for PHP.
---

# Orbel for PHP

Orbel is an API-first framework for JSON APIs. A route names a typed controller, and Orbel derives validation, RFC 9457
errors, the OpenAPI document and MCP tools from it.

## Create a project

With the `orbel` command (install it from https://orbelhq.com/php/3.x/installation.md):

```bash
orbel new my-api
cd my-api
orbel make resource Product name:string price:number
orbel migrate
orbel up -d
```

Without it, `composer create-project orbel/php my-api` creates the same project. Orbel needs PHP 8.4 or later;
`orbel up` runs the project in Docker, `orbel serve` runs it on the PHP of the machine. The API answers on
http://localhost:8000. A new project is empty: `src/` holds the business domains and nothing else.

## Work in a project

1. Read `AGENTS.md` at the root of the project: it holds the rules of the code. Its recipes are in `.ai/skills`, one
   per task.
2. Create a domain with `orbel make resource Product name:string price:number`, then `orbel migrate`. It is the flat
   folder `src/Products`, whose routes `bootstrap/routes.php` lists. What every domain shares is in `bootstrap/app.php`.
3. Write the tests of each endpoint in `tests/Feature`.
4. Run `orbel check --json` and fix the cause of each failure, never the check. The work is done when it passes.

`orbel routes --json` lists the routes, and `orbel mcp` serves the routes, the OpenAPI document and the checks as MCP
tools.

## Read the documentation

Every page of the guide is Markdown: add `.md` to its URL. Start with the page of the task:

- First endpoint, from the model to the test: https://orbelhq.com/php/3.x/first-endpoint.md
- Routes: https://orbelhq.com/php/3.x/routing.md
- Validation rules: https://orbelhq.com/php/3.x/validation.md
- Models and tables: https://orbelhq.com/php/3.x/tables.md
- Rich domains, in layers: https://orbelhq.com/php/3.x/layers.md
- Sessions and protected endpoints: https://orbelhq.com/php/3.x/sessions.md
- Upgrading a project, version by version: https://orbelhq.com/php/3.x/upgrading.md
- Every other page: https://orbelhq.com/llms.txt

A project on Orbel 2.x follows https://orbelhq.com/php/2.x/installation.md and the pages next to it, and one on 1.x
https://orbelhq.com/php/1.x/installation.md.
