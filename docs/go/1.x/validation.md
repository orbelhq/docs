# Validation

## Introduction

Orbel validates the input of an endpoint before your handler runs. The input is a struct of the application layer,
and its `validate` tags are the rules. A request that breaks them never reaches the handler: the client receives a
`422` response that lists every failing field. The same struct describes the request in the
[OpenAPI](./openapi) document and the input of an [MCP tool](./mcp).

## Validation quickstart

### Declaring the input

The input of a route lives in `internal/<domain>/application/params.go`. Each field has its JSON name and its rules:

```go
type CreateParams struct {
	Email string `json:"email" validate:"required,email,max=254,unique=users"`
	Name  string `json:"name" validate:"required,max=80"`
}
```

### Receiving the input

The input is the second argument of the handler. Only the fields of the struct reach it:

```go
func (h *Handler) Create(r *orbel.Request, params application.CreateParams) (*orbel.Response, error)
```

The body of a `POST`, `PUT` or `PATCH` is read as JSON, and the query string of a `GET`.

### The validation errors

When a field fails, Orbel answers `422 Unprocessable Content`, with every failing field at once:

```json
{
  "type": "about:blank",
  "title": "Unprocessable Content",
  "status": 422,
  "detail": "The request is invalid.",
  "errors": {"email": ["The email field must be a valid email address."]}
}
```

## Available validation rules

The type of a field comes from its Go type: `string`, `int`, `float64`, `bool`, a slice, or
`*multipart.FileHeader` for a [file](./uploads). The tag adds the rules:

| Tag | Meaning |
| --- | --- |
| `required` | Must be sent and not empty |
| `nullable` | May be `null` |
| `email`, `url`, `date`, `datetime`, `uuid` | Format of a string (`date` is `2026-12-31`) |
| `min=3`, `max=80` | Length of a string, value of a number, count of a slice, size of a file in KB |
| `oneof=id -id name` | One of the values, separated by spaces |
| `lowercase` | Stores the text in lowercase, so that `unique` sees `Ada@…` and `ada@…` as the same value |
| `unique=users` | No other row of the table holds the value |
| `exists=venues` | A row of the table has this id |
| `image` | A JPEG, PNG, GIF or WebP image, read from its content |

A wrong rule panics when the route is declared, not at the first request.

A query string is typed by its field: `?rank=2` on a `Rank int` gives `2`. An `int` refuses `36.0`, and `null` is
refused unless the field is `nullable`.

## Partial updates

On a `PATCH`, only the fields sent change. Make them pointers with `omitempty`, and leave out `required`:

```go
type UpdateParams struct {
	Email *string `json:"email,omitempty" validate:"email,max=254,unique=users"`
	Name  *string `json:"name,omitempty" validate:"max=80"`
}
```

The `unique` rule skips the row being updated.

### Fields a client may clear

A field that a client may set back to `null` is a `nullable.Value[T]`, tagged `omitzero`. `{"seat": null}` then
sets it to `null`, and `{}` keeps it:

```go
Seat nullable.Value[string] `json:"seat,omitzero" validate:"nullable,max=10"`
```

> [!WARNING]
> Two requests that send the same value at the same moment may both pass `unique`. The JSON tables then refuse the
> second write with `409`. In a database, only a `UNIQUE` constraint does: keep one in the migration.
