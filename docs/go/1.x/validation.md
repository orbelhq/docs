# Validation

The input of a route is a struct of the application layer, in `internal/<domain>/params.go`, and the second
argument of its handler. Its `validate` tags are the rules:

```go
type CreateParams struct {
	Email string `json:"email" validate:"required,email,max=254,unique=users"`
	Name  string `json:"name" validate:"required,max=80"`
}
```

The body of a `POST`, `PUT` or `PATCH` is read as JSON, the query string of a `GET`. Only the fields of the
struct reach the handler. A failure answers `422` with every failing field, before the handler runs:

```json
{
  "type": "about:blank",
  "title": "Unprocessable Content",
  "status": 422,
  "detail": "The request is invalid.",
  "errors": {"email": ["The email field must be a valid email address."]}
}
```

## Rules

The type comes from the Go type of the field: `string`, `int`, `float64`, `bool`, a slice, or
`*multipart.FileHeader` for a [file](./uploads). The tag adds:

| Tag | Meaning |
| --- | --- |
| `required` | Must be sent and not empty |
| `nullable` | May be `null` |
| `email`, `url`, `date`, `datetime`, `uuid` | Format of a string (`date` is `2026-12-31`) |
| `min=3`, `max=80` | Length of a string, value of a number, count of a slice, size of a file in KB |
| `oneof=id -id name` | One of the values, separated by spaces |
| `unique=users` | No other row of the table holds the value |
| `exists=venues` | A row of the table has this id |
| `image` | A JPEG, PNG, GIF or WebP image, read from its content |

A wrong rule panics when the route is declared, not at the first request.

A query string is typed by its field: `?rank=2` on a `Rank int` gives `2`. An `int` refuses `36.0`, and
`null` is refused unless the field is `nullable`.

## Updates

On a `PATCH`, only the fields sent change. Make them pointers with `omitempty` and leave out `required`:

```go
type UpdateParams struct {
	Email *string `json:"email,omitempty" validate:"email,max=254,unique=users"`
	Name  *string `json:"name,omitempty" validate:"max=80"`
}
```

`unique` skips the row being updated. A field that a client may clear is a `nullable.Value[T]` tagged
`omitzero`: `{"seat": null}` sets it to `null`, `{}` keeps it.

```go
Seat nullable.Value[string] `json:"seat,omitzero" validate:"nullable,max=10"`
```

Two requests that send the same value at the same moment can both pass `unique`: keep a `UNIQUE` constraint in
the migration too. The second write then answers `409`.
