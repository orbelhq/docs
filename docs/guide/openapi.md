# OpenAPI

Orbel builds the OpenAPI 3.1 document of your API from the routes. Nothing else to write: paths,
parameters, request bodies, responses and errors come from the route declarations.

```bash
./orbel openapi                              # print the document
./orbel openapi --output=public/openapi.json # write it to a file
```

| From the route | In the document |
| --- | --- |
| Method and path, `{id:int}` | Operation and typed path parameter |
| `->summary()`, `->description()` | `summary` and `description` |
| `->rules()` on `POST`, `PUT`, `PATCH` | JSON schema of the request body, with required fields and bounds |
| `->rules()` on `GET` | Query parameters |
| Method | `201` for `POST`, `204` for `DELETE`, `200` otherwise |
| Path parameters, rules | `404`, `422` and the problem details response |

The title and version come from `app.name` and `app.version` in the configuration.

Design an API contract first: write the routes with their summaries and rules, generate the
document, review it with the front-end or mobile team, then write the controllers.
