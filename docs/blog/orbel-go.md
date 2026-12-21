---
lastUpdated: false
editLink: false
sidebar: false
aside: false
title: 'Orbel for Go: typed handlers, a clear structure, one binary'
description: A tour of the Go framework for JSON APIs, where the types of a handler describe the endpoint and each domain keeps HTTP away from its rules.
date: 2026-12-21T18:30:00Z
category: Product
---

# Orbel for Go: typed handlers, a clear structure, one binary

In Go, a struct already says a lot about an endpoint: the fields, their types, their names in JSON. Orbel for Go
builds on that. The input and the output of a handler are plain types, and Orbel reads them to validate the requests,
document the API and format the responses.

This post builds a products API with Orbel 1.0 and follows one business rule from the request to its test.

## Create the project

With Go 1.26.12 or later, Git and the [`orbel` command](/blog/orbel-command), create a project and start it:

```bash
orbel new my-api --lang=go
cd my-api
orbel serve
```

The API answers on `http://localhost:8000`. The project is an ordinary Go module: it depends on
`github.com/orbelhq/go-framework`, and its only other direct dependency is the SQLite driver, which you can swap for
the one of your database.

## Generate a domain

Most domains start with a model and five endpoints. One command writes them, with their tests and their routes:

```bash
orbel make resource Product name:string price:int published:bool
```

The API now lists, shows, creates, changes and deletes products under `/v1/products`. The rows go to a JSON file for a
start, so there is no database to install.

The files are split in two packages, and that split is the main idea of the framework:

```text
internal/products/
├── product.go          the model
├── params.go           what a client may send
├── service.go          what the API does with it
└── productsapi/
    ├── handler.go      reads the request, calls the service
    ├── response.go     the JSON that the API promises
    └── products_test.go
routes/products.go      one line per route
```

`products` holds the rules and knows nothing about HTTP. `productsapi` speaks HTTP and holds no rule. The calls go in
one direction, and the linter of the project refuses an import that goes the other way.

## The input is a struct

The body of a request is a struct in `params.go`, and its `validate` tags are the rules:

```go
// CreateParams is the body of POST /v1/products.
type CreateParams struct {
	Name  string `json:"name" validate:"required,max=120,unique=products"`
	Price int    `json:"price" validate:"required,min=1"`
}
```

A request that breaks a rule never reaches your handler. The client gets every problem in one answer, in the format of
[RFC 9457](https://www.rfc-editor.org/rfc/rfc9457):

```json
{
  "type": "about:blank",
  "title": "Unprocessable Content",
  "status": 422,
  "detail": "The request is invalid.",
  "errors": {
    "name": ["The name field is already taken."],
    "price": ["The price field must be an integer."]
  }
}
```

`Published` is a field of the model but not of `CreateParams`, so a client cannot create a product that is already
published. A mistake in a tag is found early as well: it panics when the route is declared, not on the first request.

## Write the business rule

A product can be published once. That is a rule of the domain, so it goes in `service.go`:

```go
// published is the change that puts a product online.
type published struct {
	Published bool `json:"published"`
}

// Publish puts the product of the id online, once.
func (s *Service) Publish(ctx context.Context, id int) (Product, error) {
	product, err := s.table.Find(ctx, id)
	if err != nil {
		return Product{}, err
	}

	if product.Published {
		return Product{}, problem.New(409, "This product is already published.")
	}

	return s.table.Update(ctx, id, published{Published: true})
}
```

Errors are values, returned where they happen. An id that does not exist needs no special case: the error of `Find`
answers `404` by itself.

The handler stays thin. It reads the id, calls the service and returns a response:

```go
// Publish answers POST /v1/products/1/publish.
func (h *Handler) Publish(r *orbel.Request, _ orbel.None) (Response, error) {
	product, err := h.service.Publish(r.Context(), r.ID())

	return NewResponse(product), err
}
```

The second argument is the validated input. This endpoint takes none, so its type is `orbel.None`. The result is a
`Response` and never the model, which leaves you free to change how a product is stored.

One declaration in `routes/products.go` puts it online:

```go
orbel.Post(r, "/products/{id}/publish", product.Publish).
	Summary("Publish a product").
	Returns(productsapi.Example)
```

The compiler checks that the handler fits the route, and the OpenAPI document takes the input and the output from its
types.

## Dependencies you can read

Orbel for Go has no container and no configuration for your services. The routes file builds each handler from what it
needs:

```go
product := productsapi.NewHandler(products.NewService(app.Storage()))
```

When a domain needs another one, it receives its `Service` in its constructor. To know what a package depends on, you
read one function.

The same goes for middleware, which are the standard `func(http.Handler) http.Handler`. A new project already limits
each client to 60 requests a minute, with one line of `routes/api.go`:

```go
app.Use(app.Throttle("api", 60, time.Minute))
```

## Test through the API

The `orbeltest` package sends requests to the application without starting a server. Each test gets an empty storage:

```go
func TestProductIsPublishedOnce(t *testing.T) {
	api, _ := withOneProduct(t)
	first := api.Post("/v1/products/1/publish", nil).Status
	second := api.Post("/v1/products/1/publish", nil).Status

	if first != http.StatusOK || second != http.StatusConflict {
		t.Errorf("publish twice = %d, %d, want 200 and 409", first, second)
	}
}
```

`withOneProduct` is a helper that `make resource` wrote with the other tests of the domain.

## Limits that hold

One command says whether a change is done:

```bash
orbel check
```

```text
✓ style
✓ vet
✓ lint
✓ strict
✓ tests
```

It runs gofmt, `go vet`, golangci-lint, the tests with the race detector, and a strict step with rules of its own.
The limits are low on purpose:

| Rule | Limit |
| --- | --- |
| Cyclomatic complexity of a function | 3 |
| Statements and lines of a function | 8 and 20 |
| Nested blocks | 1 |
| Parameters of a constructor | 2 |
| Comments that silence a linter | 0 |

They hold for the tests too, and the framework itself follows them. A function that breaks a limit is usually doing two
things, and the check says so while the code is still fresh.

The limits also matter when a coding agent writes the code. `AGENTS.md` gives it the rules, and `orbel check` refuses
the shortcuts, such as a `//nolint` comment or a loosened setting. The agent fixes the cause or stops.

## The rest of the API

A few features come with every project and need little or no code:

- **Documentation.** In development, `/docs` lists the endpoints and sends real requests. `orbel openapi` writes the
  OpenAPI 3.1 document.
- **Concurrent changes.** Each read carries an `ETag`. A client that sends it back in `If-Match` gets a `412` when
  someone else changed the product in the meantime.
- **Versions.** `orbel version new` starts `/v2` from a copy of `/v1`, and `orbel version deprecate` announces the
  end of the old one in the headers of its responses.
- **SQL.** Two lines of `.env` move the tables to SQLite, PostgreSQL or MySQL. Migrations are plain `.sql` files, and
  the services do not change.
- **AI agents.** `.MCP()` on a route makes it a tool on `POST /mcp`, with the same middleware and validation.

## Ship one binary

In production, the API is a single file that needs no Go installation:

```bash
go build -o api ./cmd/api
./api
```

On a stop signal, it finishes the requests in progress before it exits. The project also has a `Dockerfile` that puts
this binary in a minimal image and runs it without root rights, and `orbel up` starts it on your machine.

## Get started

Orbel for Go is open source, under the MIT license. The 1.x line gets bug fixes until June 21, 2028 and security
fixes until December 21, 2028.

- [Install Orbel for Go](/go/1.x/installation) and create a project.
- [Write your first endpoint](/go/1.x/first-endpoint), step by step.
- Read the code of the [framework](https://github.com/orbelhq/go-framework) and of the
  [project template](https://github.com/orbelhq/go).

If you write PHP, the same ideas have [their own version](/blog/orbel-php).
