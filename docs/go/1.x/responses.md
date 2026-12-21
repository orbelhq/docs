# Responses and errors

## Introduction

Every response of an Orbel API follows the same shape. A successful body is wrapped in a `data` envelope, and an
error is an RFC 9457 problem details response. Your handlers return values and errors, and Orbel turns them into
the right status code and body.

## Returning responses

What a handler returns decides the answer:

| Return | Answer |
| --- | --- |
| `NewResponse(user), nil` | `200` with `{"data": {...}}` |
| `store.MapPage(page, NewResponse), nil` | `200` with `data` and `meta` |
| `orbel.Created(r.Location(user.ID), NewResponse(user)), nil` | `201` with a `Location` header |
| `orbel.None{}, nil` | `204` |
| `&orbel.Response{Status: 202, Body: job}, nil` | The status, headers and body you set |
| `Response{}, problem.New(409, "Already published.")` | An error, as problem details |

### A response is a contract

A handler returns a `Response`, never the model. The response is the public JSON of the API, while the model is
how the data is stored, so the model can change without breaking the clients:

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

Give the `Example` to the route with `Returns`, and the OpenAPI document shows it.

## Pagination

A list returns a `store.Page`, mapped to responses with `store.MapPage`. Its `meta` gives the position in the list:

```json
{
  "data": [{"id": 21, "email": "user21@example.com", "name": "Ada"}],
  "meta": {"page": 2, "per_page": 20, "total": 53, "last_page": 3}
}
```

`?per_page=` goes up to 100, and a page out of range answers `400`.

## Errors

### Returning errors

To answer an error, return a problem from the `problem` package. You may add members and headers to it:

```go
return Response{}, problem.New(409, "Already published.").
	WithExtension("field", "slug").
	WithHeader("Retry-After", "60")
```

`.WithCause(err)` keeps the cause of a problem for the log, never for the client.

### Problem details

Every error answers as problem details (RFC 9457), of type `application/problem+json`:

```json
{"type": "about:blank", "title": "Conflict", "status": 409, "detail": "Already published."}
```

Some errors need no code at all:

| Error | Answer |
| --- | --- |
| `problem.New(409, "Already published.")` | `409` with that detail |
| An unknown id in a store | `404` |
| A write that a SQL constraint refuses (`store.ErrConflict`) | `409` |
| Any other error, or a panic | `500`, logged; its message is only shown with `APP_DEBUG=true` |
