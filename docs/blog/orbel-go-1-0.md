---
lastUpdated: false
editLink: false
title: 'Orbel for Go 1.0: stable'
description: Orbel is available in Go. Version 1.0 of the core and the skeleton is stable, and 1.x is supported until the end of 2028.
date: 2026-12-21T19:00:00Z
category: Release
sidebar: false
aside: false
---

# Orbel for Go 1.0: stable

Orbel is available in Go. The core, `github.com/orbelhq/go-framework`, and the skeleton,
[orbelhq/go](https://github.com/orbelhq/go), reach 1.0 with the same conventions as PHP, built on the
standard library.

```bash
orbel new my-api --lang=go
cd my-api
orbel serve
```

The [Go guide](/go/1.x/installation) covers every feature, page by page.

## What stable means

- A minor version (`1.1`, `1.2`...) adds features and never breaks code that compiles against an earlier 1.x.
- A deprecated name keeps working, marked `Deprecated:`, until 2.0, which uses a new module path ending in `/v2`.
- 1.x gets bug fixes until 2028-06-21 and security fixes until 2028-12-21.

## What is in 1.0

- Typed routes: a handler takes the struct of its input, validated before the call, and returns its response.
- Routes per version, with deprecated versions announced in the `Sunset` header.
- Errors as RFC 9457 problem details, `ETag` and `If-Match` against lost updates.
- Data in JSON files or SQL, with `.sql` migrations and seeds.
- `/docs` to read and try every route, and an OpenAPI 3.1 document.
- `orbel make resource` and `orbel make api`, which write a domain in two layers: the model and its `Service`,
  then the HTTP handlers that call it.
- Sessions with CSRF, rate limiting, CORS, a cache, uploads and a health check.
- `POST /mcp` to expose routes as tools for AI agents, through the same middlewares and validation.

## Strict by default

`orbel check` runs the same steps on a laptop, in the `pre-commit` hook and in the CI: gofmt, vet,
golangci-lint, the tests with the race detector, and a strict step. Every function keeps a cyclomatic complexity
of 3 at most, 8 statements and 20 lines; a block nests once at most and a constructor takes 2 parameters at
most. A linter directive that silences a finding fails the check. The core and the skeleton follow these limits,
tests included, and `AGENTS.md` gives them to coding agents in one file.

## Upgrade

From 0.12, update the core in `go.mod`: `go get github.com/orbelhq/go-framework@v1.0.0`. Nothing else changes.
