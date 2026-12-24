# OpenAPI

## Introduction

OpenAPI is the standard description of an HTTP API. Clients generate code from it, and tools display it as
documentation. Orbel builds the OpenAPI 3.1 document of your API from the routes and the types of their handlers, so
there is nothing else to write, and the document never says something else than the code.

## Generating the document

The `openapi` command prints the document, or writes it to a file:

```bash
orbel openapi              # print the document
orbel openapi openapi.json # write it to a file
```

With [debug](./configuration#debug-mode) on, the API serves it too, on `http://localhost:8000/openapi.json`. Give this
address to the tool that you use to read or to call an API.

> [!NOTE]
> `/openapi.json` answers `404` in production. A tool that runs in a web page of another origin cannot read it: give it
> the file that `orbel openapi openapi.json` writes.

### What the document holds

| In the code | In the document |
| --- | --- |
| The method and the path, `{id:int}` | The operation and its typed path parameter |
| `summary` | The summary of the operation |
| The class of the body, `CreateUserParams` | The JSON schema of the body, with the required fields and their bounds |
| The class of the query, `ListUsersParams` | The query parameters |
| `PageRequest` and `Page<UserResponse>` | The `page` and `per_page` parameters, and `meta` in the response |
| `UserResponse` | The fields of the response |
| `UserResponse`, `Created`, `Accepted`, `Unit` | `200`, `201`, `202`, `204` |
| `Precondition`, `requirePrecondition()` | The `If-Match` header, `412`, and `428` when it is required |
| `idempotent()` | The `Idempotency-Key` header, `400`, `409` and `422` |
| `header("X-Total", "What it says")` | A header of the success; `ETag` and `Location` are there by themselves |
| `requireSession(sessions)` | The `Session` security scheme (HTTP bearer), `security` and `401` on the operation |

The title and the version come from `APP_NAME` and `APP_VERSION` in `.env`.
