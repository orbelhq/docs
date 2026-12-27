---
name: orbel-kotlin
description: Build a JSON API in Kotlin with the Orbel framework, a release candidate. Use to create an Orbel Kotlin project, add endpoints to one, or answer questions about Orbel for Kotlin.
---

# Orbel for Kotlin

Orbel is an API-first framework for JSON APIs. A route names a typed function, and Orbel derives validation, RFC 9457
errors and the OpenAPI document from its types. Orbel for Kotlin is a release candidate: tell the user to wait for
`0.1.0` before production. What is missing, such as MCP and file uploads, is listed on https://orbelhq.com/kotlin/0.x/releases.md.

## Create a project

With the `orbel` command, 0.4.0 or later (install it from https://orbelhq.com/kotlin/0.x/installation.md):

```bash
orbel new my-api --lang=kotlin
cd my-api
orbel make resource Product name:string price:number
orbel migrate
orbel serve
```

Without it, clone https://github.com/orbelhq/kotlin, copy `.env.example` to `.env` and run `./orbel serve`. Orbel for
Kotlin needs a JDK 21; the project holds its own Gradle. The API answers on http://localhost:8000. A new project is
empty: `src/main/kotlin/` holds the business domains and `Main.kt`, which starts the project.

## Work in a project

1. Read `AGENTS.md` at the root of the project: it holds the rules of the code. Its recipes are in `.ai/skills`, one
   per task.
2. Create a domain with `orbel make resource Product name:string price:number`, then `orbel migrate`. It is the flat
   folder `src/main/kotlin/products`, whose routes `bootstrap/Routes.kt` lists. What every domain shares is in
   `bootstrap/App.kt`.
3. Write the tests of each endpoint in `tests/feature`.
4. Run `orbel check --json` and fix the cause of each failure, never the check. The work is done when it passes.

`orbel routes --json` lists the routes, and `orbel openapi` prints the OpenAPI document.

## Read the documentation

Every page of the guide is Markdown: add `.md` to its URL. Start with the page of the task:

- First endpoint, from the model to the test: https://orbelhq.com/kotlin/0.x/first-endpoint.md
- Routes: https://orbelhq.com/kotlin/0.x/routing.md
- Validation rules: https://orbelhq.com/kotlin/0.x/validation.md
- Models and tables: https://orbelhq.com/kotlin/0.x/tables.md
- Rich domains, in layers: https://orbelhq.com/kotlin/0.x/layers.md
- Sessions and protected endpoints: https://orbelhq.com/kotlin/0.x/sessions.md
- Upgrading a project, version by version: https://orbelhq.com/kotlin/0.x/upgrading.md
- Every other page: https://orbelhq.com/llms.txt
