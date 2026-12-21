# OpenAPI

Orbel builds an OpenAPI 3.1 document from your routes. Each typed handler gives the input and the output of its
route; nothing else is written by hand.

```bash
orbel openapi -output=openapi.json
```

With `APP_DEBUG=true`, the API also serves:

| Path | Content |
| --- | --- |
| `/docs` | A page to read and try every route |
| `/openapi.json` | The document |

Both are off in production.

## What the document holds

- Each route, with its version, path parameters, query string or body, built from the input struct and its
  `validate` tags.
- The response of each route, built from the `Out` type of the handler, with `data` and `meta` for a page.
- The errors each route can answer: `404` on a path with a parameter, `422` with rules, `400` for a page.
- `APP_NAME` as the title and `APP_VERSION` as the version.

Two methods of a route add to it:

```go
orbel.Get(r, "/users/{id}", user.Get).
	Summary("Show a user").
	Returns(usersapi.Example)
```

`.Summary` names the operation; `.Returns` gives an example response
(`.Returns([]usersapi.Response{usersapi.Example})` for a page).

## Design first

Start from a contract instead: `orbel make api openapi.json` writes the domains of an OpenAPI document. See
[Resources](./resources).
