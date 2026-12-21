# Responses and errors

What a handler returns decides the answer:

| Return | Answer |
| --- | --- |
| `NewResponse(user), nil` | `200` with `{"data": {...}}` |
| `store.MapPage(page, NewResponse), nil` | `200` with `data` and `meta` |
| `orbel.Created(r.Location(user.ID), NewResponse(user)), nil` | `201` with a `Location` header |
| `orbel.None{}, nil` | `204` |
| `&orbel.Response{Status: 202, Body: job}, nil` | The status, headers and body you set |
| `Response{}, problem.New(409, "Already published.")` | An error, as problem details |

## A response is a contract

Return a `Response`, never the model. The response is the public JSON; the model is how the data is stored:

```go
// Response is the JSON of a user: the public contract of the API.
type Response struct {
	ID    int    `json:"id"`
	Email string `json:"email"`
	Name  string `json:"name"`
}

// Example is a user as the API shows it, for the documentation of the routes.
var Example = Response{ID: 1, Email: "ada@example.com", Name: "Ada Lovelace"}
```

## Pages

A list returns a `store.Page`. Its `meta` gives the position in the list:

```json
{
  "data": [{"id": 21, "email": "user21@example.com", "name": "Ada"}],
  "meta": {"page": 2, "per_page": 20, "total": 53, "last_page": 3}
}
```

`?per_page=` goes up to 100. A page out of range answers `400`.

## Errors

Every error answers as problem details (RFC 9457), with `application/problem+json`:

```json
{"type": "about:blank", "title": "Conflict", "status": 409, "detail": "Already published."}
```

| Error | Answer |
| --- | --- |
| `problem.New(409, "Already published.")` | `409` with that detail |
| `.WithExtension("field", value)` | Adds a member to the document |
| `.WithHeader("Retry-After", "60")` | Adds a header to the answer |
| An unknown id in a store | `404` |
| A write that a SQL constraint refuses (`store.ErrConflict`) | `409` |
| Any other error, or a panic | `500`, logged; its message is shown only with `APP_DEBUG=true` |

`.WithCause(err)` keeps the cause of a problem for the log, never for the client.
