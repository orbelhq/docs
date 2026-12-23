# Handlers

## Introduction

A handler holds what answers the endpoints of one domain. The `Handler` of the users answers the requests that
read, create and change users, and the routes of the domain only point to its methods. It knows HTTP and nothing of the
storage: each method calls the service of the domain, and gives its result as a response.

## Writing handlers

A handler is a struct that holds its service. Each method answers an endpoint:

```go
package users

import orbel "github.com/orbelhq/go-framework/v2"

// Handler answers the routes of the users. An unknown id answers 404 by itself.
type Handler struct {
	service *Service
}

// NewHandler answers with the users of the service.
func NewHandler(service *Service) *Handler {
	return &Handler{service: service}
}

// Show answers a user.
func (h *Handler) Show(r *orbel.Request, in ShowParams) (Response, error) {
	user, err := h.service.Find(r.Context(), in.ID)

	return NewResponse(user), err
}
```

Once the method exists, point a route to it:

```go
orbel.Get("/users/{id:int}", handler.Show).Summary("Show a user"),
```

The `Find` method of the service gives the error of an unknown user, which Orbel answers with `404`. When a method gives
an error, its other result is ignored, so both go in one `return`.

### The usual methods

The handlers that `orbel make resource` writes have the same five methods, and yours may add verbs of the business,
such as `Deactivate`:

| Method | Route |
| --- | --- |
| `List` | `GET /users` |
| `Show` | `GET /users/{id:int}` |
| `Create` | `POST /users` |
| `Update` | `PATCH /users/{id:int}` |
| `Delete` | `DELETE /users/{id:int}` |
| `Deactivate` | `POST /users/{id:int}/deactivate` |

## Reading the request

A method takes two values: the request, and its input. The input is a struct that holds what the route takes from the
path, the query string and the body, already checked, see [Validation](./validation). A method that takes nothing asks
for an `orbel.None`:

```go
// SignOut ends the session.
func (h *Handler) SignOut(r *orbel.Request, _ orbel.None) (orbel.None, error) {
	return orbel.None{}, h.sessions.End(r.Context(), r.Session())
}
```

The request gives the rest:

| Call | What it gives |
| --- | --- |
| `r.Context()` | The context, which ends when the client leaves: give it to the service |
| `r.Page()` | The page of a list, see [Pagination](./responses#pagination) |
| `r.Session()` | The session, behind [`RequireSession`](./sessions) |
| `r.RequestID()` | The [id of the request](./responses#request-ids) |
| `orbel.Precondition(r, NewResponse)` | The check of `If-Match`, see [Concurrent changes](./http#concurrent-changes-with-if-match) |
| `r.Header`, `r.URL` | What a standard `*http.Request` holds |

### Services

What a handler needs goes in its constructor, and `Routes` builds it from the application:

```go
handler := NewHandler(NewService(app.Storage()), app.Sessions())
```

| Call | What it gives |
| --- | --- |
| `app.Storage()` | The [tables](./tables) |
| `app.Sessions()` | The [sessions](./sessions) |
| `app.Cache()` | The [cache](./cache) |
| `app.Uploads()` | The [files](./uploads) that clients sent |
| `app.Config().Logger` | The [log](./logging) |

## Return values

A handler answers a **response**, never a model. The response is the public JSON contract of the API, so the model can
change without breaking the clients. The type that the method gives decides the status:

| Return type | Answer |
| --- | --- |
| `Response` | `200` with `{"data": {...}}` |
| `store.Page[Response]` | `200` with `data` and `meta` |
| `orbel.Created[Response]` | `201` with `{"data": {...}}` and `Location: /v1/users/3` |
| `orbel.Accepted[Response]` | `202`, for work that ends later |
| `orbel.None` | `204 No Content` |
| `orbel.Response[Response]` | The status and the headers that you choose |

To learn how to write a response, see [Responses and errors](./responses).
