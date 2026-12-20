# OpenAPI

Orbel builds the OpenAPI 3.1 document of your API from the routes. Nothing else to write: paths,
parameters, request bodies, responses and errors come from the route declarations.

```bash
orbel openapi                              # print the document
orbel openapi --output=public/openapi.json # write it to a file
```

| From the route | In the document |
| --- | --- |
| Method and path, `{id}` | Operation and typed path parameter |
| `->summary()`, `->description()` | `summary` and `description` |
| `->rules()` on `POST`, `PUT`, `PATCH` | JSON schema of the request body, with required fields and bounds |
| `->rules()` on `GET` | Query parameters |
| Method | `201` for `POST`, `204` for `DELETE`, `200` otherwise |
| Return type of the action: `UserResource`, or `Paginated` with `@return Paginated<UserResource>` | Fields of the response, with an example |
| `$router->resource()` | Fields of the rows, with their `id` |
| Path parameters, rules | `404`, `422` and the problem details response, with its schema (`components.schemas.Problem`) |

The title and version come from `app.name` and `app.version` in the configuration. The fields of a
response come from its resource: Orbel renders it with a sample model, so the example matches the
JSON your API sends.

## Read and try the API on `/docs`

In development (`APP_DEBUG=true`), open `http://localhost:8000/docs`. The page lists every endpoint
by resource, with its parameters, body and responses, and sends requests: fill the fields, add a
Bearer token, send, read the answer, or copy it as `curl`. `GET /openapi.json` serves the document
it reads. Both answer `404` in production.

## Design first

Write the contract before the code, in any OpenAPI editor, export it as JSON, then let Orbel
build the API from it:

```bash
orbel make:api openapi.json
```

Each resource of the document, such as `POST /v1/products` with a JSON body, becomes a domain
(`src/Products/`: model, repository, resource, controller) and its five routes in `routes/v1.php`,
with the rules read from the body: types, required fields, formats, bounds and lists of values. A
domain that already exists is left as it is. Review the contract with the front-end or mobile
team, generate, then fill the controllers.
