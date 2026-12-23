# OpenAPI

## Introduction

OpenAPI is the standard description of an HTTP API. Clients generate code from it, and tools display it as
documentation. Orbel builds the OpenAPI 3.1 document of your API from the routes and the types of their handlers,
so there is nothing else to write, and the document never says something else than the code.

## Generating the document

The `openapi` command prints the document, or writes it to a file:

```bash
orbel openapi                       # print the document
orbel openapi --output=openapi.json # write it to a file
```

### What the document holds

| In the code | In the document |
| --- | --- |
| The method and the path, `Path<i64>` | The operation and its typed path parameter |
| `summary` | The summary of the operation |
| `Json<CreateParams>` | The JSON schema of the body, with the required fields and their bounds |
| `Query<ListParams>` | The query parameters |
| `Paging`, `Page<UserResponse>` | The `page` and `per_page` parameters, and `meta` in the response |
| The type that the handler gives | The fields of the response |
| `Resource`, `Created`, `Accepted`, `NoContent` | `200`, `201`, `202`, `204` |
| `Precondition`, `require_precondition` | The `If-Match` header, `412`, and `428` when it is required |
| `idempotent` | The `Idempotency-Key` header, `400`, `409` and `422` |
| The `///` comment of a field | Its description |
| `require_session` | The `Session` security scheme (HTTP bearer), `security` and `401` on the operation |

The title and the version come from `APP_NAME` and `APP_VERSION` in `.env`.

## Reading and trying the API

With [debug](./configuration#debug-mode) on, open `http://localhost:8000/docs`. The page lists every endpoint by
resource, with its parameters, body and responses, and it sends requests: fill the fields, add a Bearer token, send,
then read the answer or copy it as `curl`. `GET /openapi.json` serves the document it reads.

> [!NOTE]
> Both `/docs` and `/openapi.json` answer `404` in production. The page comes from the feature `docs` of `orbel`, which
> a new project enables in `Cargo.toml`.

## Design first

You may also write the contract before the code. Design it in any OpenAPI editor, export it as JSON, then let
Orbel build the API from it:

```bash
orbel make api openapi.json
orbel migrate
```

Each path of a version that creates a resource, such as `POST /v1/products` with a JSON body, becomes a domain with its
five endpoints, its table and its tests, as [`make resource`](./first-endpoint#creating-the-domain) writes them. The
params follow the body: types, required fields, formats, bounds and lists of values. A domain that already exists is
left as it is.

The command writes nothing for a body that the code would not follow. It says what it created, updated, skipped and
refused, and why, and exits with `1` when it refused a path. Write that domain with `make resource`, then add the
[rule](./validation#rules-of-your-own) to its model.

This lets you review the contract with the front-end or mobile team first, generate the code, then write the rules of
the business.
