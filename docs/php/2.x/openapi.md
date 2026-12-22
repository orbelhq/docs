# OpenAPI

## Introduction

OpenAPI is the standard description of an HTTP API. Clients generate code from it, and tools display it as
documentation. Orbel builds the OpenAPI 3.1 document of your API from the routes, so there is nothing else to write:
the paths, parameters, request bodies, responses and errors all come from the route declarations.

## Generating the document

The `openapi` command prints the document, or writes it to a file:

```bash
orbel openapi                              # print the document
orbel openapi --output=public/openapi.json # write it to a file
```

### What the document holds

| From the route | In the document |
| --- | --- |
| Method and path, `{id}` | Operation and typed path parameter |
| `summary` and `description` | `summary` and `description` |
| `rules` on `POST`, `PUT`, `PATCH` | JSON schema of the request body, with required fields and bounds |
| `rules` on `GET` | Query parameters |
| Method | `201` for `POST`, `204` for `DELETE`, `200` otherwise |
| Return type of the action: `UserResource`, or `Paginated` with `@return Paginated<UserResource>` | Fields of the response, with an example |
| `$router->resource()` | Fields of the rows, with their `id` |
| Path parameters, rules | `404`, `422` and the problem details response, with its schema (`components.schemas.Problem`) |
| `->middleware(RequireSession::class)` | The `bearerAuth` scheme in `components.securitySchemes`, `security` and `401` on the operation |

The title and the version come from `app.name` and `app.version` in the configuration. The fields of a response
come from its resource: Orbel renders it with a sample model, so the example matches the JSON your API sends.

## Reading and trying the API

With debug on, open `http://localhost:8000/docs`. The page lists every endpoint by resource, with its parameters,
body and responses, and it sends requests: fill the fields, add a Bearer token, send, then read the answer or copy
it as `curl`. `GET /openapi.json` serves the document it reads.

> [!NOTE]
> Both `/docs` and `/openapi.json` answer `404` in production.

## Design first

You may also write the contract before the code. Design it in any OpenAPI editor, export it as JSON, then let
Orbel build the API from it:

```bash
orbel make:api openapi.json
```

Each resource of the document, such as `POST /v1/products` with a JSON body that has properties, becomes a domain
in `src/Products`, with its façade and its four layers, and its routes in `Interface/ProductRoutes.php`, listed in
`routes/api.php`: the routes of the
operations that the document declares, `GET` and `POST` of `/v1/products`, `GET`, `PATCH` and `DELETE` of
`/v1/products/{id}`. Paths in kebab-case, such as `/v1/loan-requests`, give `LoanRequest`. The rules are read from
the body: types, required fields, formats, bounds and lists of values; a nested object is an `array`. The command
follows the references inside the document, such as `{"$ref": "#/components/schemas/Product"}`, and stops, writing
nothing, on a reference to another file: bundle the document into one file first. A domain that already exists is
left as it is.

The command then lists every operation of the document that it did not write, `Not written: "GET /v1/ping"`, and
what it does not read: summaries, query parameters, responses, keywords beside a `$ref`, the types of the items of a
list and nested properties. With `--json`, they are in `ignored` and `next`.

This lets you review the contract with the front-end or mobile team first, generate the code, then fill the
controllers.
