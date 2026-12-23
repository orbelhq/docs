# Validation

## Introduction

Orbel validates the input of an endpoint before your code runs. You write the input as a struct: its fields are what the
client sends, their types and their `validate` tags are the rules. A request that breaks them never reaches the handler:
the client receives a `422` response that lists every wrong field. The same struct describes the request in the
[OpenAPI](./openapi) document and the input of an [MCP tool](./mcp), so the contract is written once.

## Validation quickstart

### Writing the params

The inputs of a domain are in its `params.go`, a struct per route:

```go
package users

// CreateParams are what a request that creates a user gives.
type CreateParams struct {
	Email string `json:"email" validate:"required,email,lowercase,max=254"`
	Name  string `json:"name" validate:"required,min=1,max=80"`
}
```

A first tag says where the field comes from, and gives its name for the client:

| Tag | Where the value comes from |
| --- | --- |
| `path:"id"` | The path, `/users/{id:int}` |
| `query:"sort"` | The query string, `?sort=-id` |
| `json:"email"` | The body: a JSON object, or a form on a route that takes a [file](./uploads) |

A field without `required` may be left out: it then has the zero value of its type.

### Reading the validated input

The handler names the struct in its second parameter, and gives it to the service. Nothing else declares it, neither the
route nor a configuration:

```go
// Create creates a user, and answers 201 with its location.
func (h *Handler) Create(r *orbel.Request, in CreateParams) (orbel.Created[Response], error) {
	user, err := h.service.Create(r.Context(), in)

	return orbel.Created[Response]{Body: NewResponse(user)}, err
}
```

The struct holds **only** the declared fields, so an unexpected field never reaches your code. A [table](./tables)
stores it as it is, `s.table.Create(ctx, in)`, or the service builds the model with values of its own:

```go
return s.table.Create(ctx, User{Email: in.Email, Name: in.Name, Active: true})
```

### The validation errors

When a field fails, Orbel answers `422 Unprocessable Content`, with every wrong field at once:

```json
{
  "type": "about:blank",
  "title": "Unprocessable Content",
  "status": 422,
  "detail": "The request is invalid.",
  "instance": "urn:orbel:request:YEYYPOSNZCMGQOEWROZO2KI27X",
  "errors": {
    "email": ["The email field must be a valid email address."],
    "name": ["The name field is required."]
  }
}
```

## The fields that a change sends

A `PATCH` changes only the fields that it sends. Its struct has the id of the path, then a pointer per field with
`omitempty`, or `omitzero` as `orbel make resource` writes it, so that a field left out is known from an empty one:

```go
// UpdateParams are what a change of a user gives: only the fields sent change.
type UpdateParams struct {
	ID int `path:"id"`

	Email *string `json:"email,omitempty" validate:"email,lowercase,max=254"`
	Name  *string `json:"name,omitempty" validate:"min=1,max=80"`
}
```

A field that is sent keeps its rules, and `Update` of the table changes it alone. The field of the path is never
written.

### Fields that a client may clear

A `null` is refused, unless the field is a `nullable.Value`, of the package
`github.com/orbelhq/go-framework/v2/nullable`. Tag it `omitzero`:

```go
Phone nullable.Value[string] `json:"phone,omitzero" validate:"max=20"`
```

`{"phone": "+225 01"}` sets the phone, `{"phone": null}` clears it, and `{}` keeps it. In the model, the field is a
`*string`, and its column accepts `NULL`.

## Available types

| Field | What a client sends |
| --- | --- |
| `string`, `int`, `float64`, `bool` | This type of JSON: `"5"` is not an integer |
| `time.Time` | A date and time of RFC 3339 with its offset, such as `2026-12-31T20:00:00Z` |
| `[]string`, `[]int`... | A list |
| A struct, `[]LineParams` | An object, a list of objects |
| `nullable.Value[T]` | A value, or `null` |
| `*multipart.FileHeader` | A [file](./uploads): the body is then a form, `multipart/form-data` |

A query string is text, so its values are read as the type of the field: `?user_id=3` reaches your code as the number
`3`. An empty value, `?name=`, counts as left out.

## Available rules

The `validate` tag lists the rules, separated by commas:

| Rule | Passes when the value |
| --- | --- |
| `required` | Is sent; a text is not empty |
| `min=1`, `max=80` | Has at least or at most this size: the characters of a text, the value of a number, the count of a list, the KB of a file |
| `email` | Is a valid email address |
| `url` | Is an `http` or `https` URL |
| `uuid` | Is a UUID |
| `date` | Is a calendar date such as `2026-12-31`, on a `string` |
| `datetime` | Is a date and time of RFC 3339, on a `string` |
| `oneof=draft published` | Is one of these values, separated by spaces |
| `lowercase` | Is any text: it is stored, compared and filtered in lowercase |
| `image` | Is an uploaded JPEG, PNG, GIF or WebP image, read from its content |

A rule that is not written well, such as `max=many`, stops the start with the name of the field.

> [!TIP]
> Give every text and every list a `max`. A client then never sends more than what your database and your code
> expect.

### Lists and nested objects

An order holds several lines, each with fields of its own. Write the line as params too, and make a list of it:

```go
// PlaceParams are what a request that places an order gives.
type PlaceParams struct {
	Customer string       `json:"customer" validate:"required,min=1,max=80"`
	Lines    []LineParams `json:"lines" validate:"required,min=1,max=50"`
}

// LineParams are what it orders of one product. The price of a unit is in cents.
type LineParams struct {
	Product   string `json:"product" validate:"required,min=1,max=80"`
	Quantity  int    `json:"quantity" validate:"required,min=1,max=1000"`
	UnitPrice int    `json:"unit_price" validate:"required,min=0,max=100000000"`
}
```

An error names the path of its field: `{"errors": {"lines.0.quantity": ["The lines.0.quantity field must be at least
1."]}}`.

### Unique values

A value that only one row may have, such as an email, is a rule of what is stored. Tag the field of the
[model](./tables#unique-fields) with `store:"unique"`, and the second user with the same email receives a `422`:

```json
{"errors": {"email": ["The email field is already taken."]}}
```

The value is compared as it is stored, which is why the example above adds `lowercase`: `Ada@example.com` and
`ada@example.com` are then one address.

### Values of another resource

That a product exists is a rule of the business, so the service reads it: `s.products.Find(ctx, in.ProductID)` gives the
error of a `404` when it does not.

## Rules of your own

There is no rule to register. A rule that the tags do not have is code of the business: write it in the model or in the
service, which refuses with an error of the [`domain`](./responses#refusing-in-a-business-rule) package. The same rule
then holds for a request, a seed and a test.
