# OpenAPI

## Introduction

OpenAPI is the standard description of an HTTP API. Clients generate code from it, and tools display it as
documentation. Orbel builds the OpenAPI 3.1 document of your API from the routes: each typed handler gives the
input and the output of its route, so nothing is written by hand.

## Generating the document

The `openapi` command writes the document to a file:

```bash
orbel openapi -output=openapi.json
```

### What the document holds

- Each route, with its version, its path parameters, and its query string or body, built from the input struct and
  its `validate` tags.
- The response of each route, built from the `Out` type of the handler, with `data` and `meta` for a page.
- The errors each route may answer: `404` on a path with a parameter, `422` with rules, `400` for a page.
- `APP_NAME` as the title, and `APP_VERSION` as the version.

### Describing a route

Two methods of a route add to the document:

```go
orbel.Get(r, "/users/{id}", user.Get).
	Summary("Show a user").
	Returns(usersapi.Example)
```

`Summary` names the operation, and `Returns` gives an example response. For a page, give a slice:
`Returns([]usersapi.Response{usersapi.Example})`.

## Reading and trying the API

With `APP_DEBUG=true`, the API also serves the document and a page to read it:

| Path | Content |
| --- | --- |
| `/docs` | A page to read and try every route |
| `/openapi.json` | The document |

> [!NOTE]
> Both are off in production.

## Design first

You may also start from a contract instead of the code. The `make api` command writes the domains of an OpenAPI
document:

```bash
orbel make api openapi.json
```

See [Resources](./resources).
