# Controllers

## Introduction

A controller holds what answers the endpoints of one domain. The `UserController` answers the requests that
read, create and change users, and the routes of the domain only point to its methods. It knows HTTP and nothing of the
storage: each method calls the service of the domain, and gives its result as a response.

## Writing controllers

A controller is a class that holds its service. Each method answers an endpoint:

```ts
import type { ById, Context } from '@orbel/framework';

import type { UserService } from './user.service.ts';
import type { User } from './user.ts';

/** Answers the routes of the users. An unknown id answers 404 by itself. */
export class UserController {
  readonly #service: UserService;

  constructor(service: UserService) {
    this.#service = service;
  }

  /** Shows a user. */
  readonly show = ({ params }: Context<{ params: ById }>): Promise<User> => this.#service.find(params.id);
}
```

Once the method exists, point a route to it:

```ts
route.get('/users/{id:int}').summary('Show a user').returns(UserResponse).handle(users.show),
```

A method is an arrow function in a `readonly` field, so that it keeps its `this` when the route calls it. The `find`
method of the service throws the error of an unknown user, which Orbel answers with `404`.

### The usual methods

The controllers that `orbel make resource` writes have the same five methods, and yours may add verbs of the business,
such as `deactivate`:

| Method | Route |
| --- | --- |
| `list` | `GET /users` |
| `show` | `GET /users/{id:int}` |
| `create` | `POST /users` |
| `update` | `PATCH /users/{id:int}` |
| `delete` | `DELETE /users/{id:int}` |
| `deactivate` | `POST /users/{id:int}/deactivate` |

## Reading the request

A method takes one value, the context of the request, and names in its type what it reads there. The route gives each
part, already checked, see [Validation](./validation):

```ts
/** Changes the fields sent, unless `If-Match` names another version of the user. */
readonly update = ({
  params,
  body,
  precondition,
}: Context<{ params: ById; body: UpdateUserParams; precondition: Precondition }>): Promise<User> =>
  this.#service.update(params.id, body, precondition.on(UserResponse));
```

| Field | What it gives |
| --- | --- |
| `params` | The parameters of the path |
| `query` | The query string, by the schema of `query` |
| `body` | The body, by the schema of `body` |
| `page` | The page of a list, see [Pagination](./responses#pagination) |
| `session` | The session, behind [`requireSession`](./sessions) |
| `precondition` | The check of `If-Match`, see [Concurrent changes](./http#concurrent-changes-with-if-match) |
| `id` | The [id of the request](./responses#request-ids) |
| `address` | The IP address of the client |
| `request`, `url` | The standard `Request`, and its `URL` |

For a slow call to another service, give it `request.signal`. It ends the call when the client leaves:

```ts
const answer = await fetch(rates, { signal: request.signal });
```

### Services

What a controller needs goes in its constructor, and the routes build it from the application:

```ts
const accounts = new AccountController(new AccountService(app.storage), app.sessions(SignedIn));
```

| Call | What it gives |
| --- | --- |
| `app.storage` | The [tables](./tables) |
| `app.sessions(schema)` | The [sessions](./sessions) |
| `app.cache` | The [cache](./cache) |
| `app.uploads` | The [files](./uploads) that clients sent |
| `app.config.logger` | The [log](./logging) |

A constructor takes three values at most. Beyond, group them in an interface, as the
[statistics](./cache#retrieve-and-store) do.

## Return values

A controller gives a model, and the route turns it into a **response**. The response is the public JSON contract of the
API: only the fields of its schema are sent, so the model can change without breaking the clients. The route and the
value decide the status:

| Route | Value | Answer |
| --- | --- | --- |
| `.returns(UserResponse)` | The model | `200` with `{"data": {...}}` |
| `.returns(pageOf(UserResponse))` | A page of models | `200` with `data` and `meta` |
| `.creates(UserResponse)` | `created(user)` | `201` with `{"data": {...}}` and `Location: /v1/users/3` |
| `.accepts(ExportResponse)` | `accepted(job, {...})` | `202`, for work that ends later |
| None of them | Nothing | `204 No Content` |
| `.returns(ReportResponse)` | `new Reply(report, {...})` | The status and the headers that you choose |

To learn how to write a response, see [Responses and errors](./responses).
