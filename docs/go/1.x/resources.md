# Resources

One command writes a whole domain: its model, its `Service`, five endpoints, their tests and their routes.

```bash
orbel make resource Product name:string price:float in_stock:bool
```

The fields are `string`, `int`, `float` or `bool`. It writes the two layers of the domain:

| File | Layer | Holds |
| --- | --- | --- |
| `internal/products/product.go` | application | `Product`, a struct with json tags in snake_case |
| `internal/products/params.go` | application | `CreateParams` and `UpdateParams`, with their rules |
| `internal/products/service.go` | application | `Service`: `List`, `Find`, `Create`, `Update`, `Delete` |
| `internal/products/productsapi/handler.go` | interface | `Handler`, the typed handlers |
| `internal/products/productsapi/response.go` | interface | `Response`, `NewResponse` and `Example` |
| `internal/products/productsapi/products_test.go` | interface | The HTTP tests of the routes |
| `routes/products.go` | contract | One line per route |

It adds `productRoutes(r, app)` to `V1`. The API now answers:

| Route | Answer |
| --- | --- |
| `GET /v1/products` | A page of products |
| `GET /v1/products/{id}` | One product |
| `POST /v1/products` | `201` with `Location` |
| `PATCH /v1/products/{id}` | The changed product |
| `DELETE /v1/products/{id}` | `204` |

The rows are kept in `storage/data/products.json` until you move them to a [database](./database). The
generated code holds to the limits of `orbel check`: run it, then change the domain as you need.

## Design first

Start from an OpenAPI document in JSON:

```bash
orbel make api openapi.json
```

Each `POST /v1/products` of the document with a JSON body becomes a domain, with the rules read from the schema
of its body. A domain already in `internal/` is left as it is. Names, enum values or bounds that are not plain
values are refused, so that a document never writes code.
