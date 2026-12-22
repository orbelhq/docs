# Resources

## Introduction

Most domains start the same way: a model, a service, and five endpoints to list, show, create, change and delete
it. One command writes all of it, with the tests and the routes, so you can start from working code and change
what your domain needs.

## Generating a resource

The `make resource` command accepts the name of the model and its fields. A field is `string`, `int`, `float` or
`bool`:

```bash
orbel make resource Product name:string price:float in_stock:bool
```

It writes the façade and the four layers of the domain, and its routes:

| File | Layer | Holds |
| --- | --- | --- |
| `internal/products/products.go` | façade | `NewHandler`, `NewService`, and the names that other code uses |
| `internal/products/interfaces/handler.go` | interface | `Handler`, the typed handlers |
| `internal/products/interfaces/response.go` | interface | `Response`, `NewResponse` and `Example` |
| `internal/products/interfaces/products_test.go` | interface | The HTTP tests of the routes |
| `internal/products/application/service.go` | application | `Service`: `List`, `Find`, `Create`, `Update`, `Delete` |
| `internal/products/application/params.go` | application | `CreateParams` and `UpdateParams`, with their rules |
| `internal/products/domain/product.go` | domain | `Product`, a struct with JSON tags in snake_case |
| `internal/products/infrastructure/table.go` | infrastructure | `NewTable`, the table of the products |
| `routes/products.go` | contract | One line per route |

### The routes

The command also adds `productRoutes` to `v1Routes` in `routes/v1.go`, so the API answers at once:

| Route | Answer |
| --- | --- |
| `GET /v1/products` | A page of products |
| `GET /v1/products/{id}` | One product |
| `POST /v1/products` | `201` with `Location` |
| `PATCH /v1/products/{id}` | The changed product |
| `DELETE /v1/products/{id}` | `204` |

The rows are kept in `storage/data/products.json` until you move them to a [database](./database). The generated
code holds to the limits of `orbel check`: run it, then change the domain as you need.

## Design first

You may also start from an OpenAPI document in JSON:

```bash
orbel make api openapi.json
```

Each `POST /v1/products` of the document with a JSON body becomes a domain, with the rules read from the schema of
its body. A domain already in `internal/` is left as it is.

> [!NOTE]
> Names, enum values or bounds that are not plain values are refused, so a document never writes code.
