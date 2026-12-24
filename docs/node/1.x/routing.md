# Routing

## Introduction

Every endpoint of an Orbel API is declared in the routes of its domain. A route ties an HTTP method and a path to the
function that answers it, with the schemas of what it reads and answers. Orbel reads those schemas to validate requests,
to write the OpenAPI document and to expose the endpoint to AI agents, so an endpoint is described once.

## Basic routing

A route is a value. The routes of a domain are a list, which a function named after its folder gives:

```ts
import { type App, pageOf, route, type RouteList } from '@orbel/framework';

import { UserController } from './user.controller.ts';
import { CreateUserParams, ListUsersParams } from './user.params.ts';
import { UserResponse } from './user.response.ts';
import { UserService } from './user.service.ts';

/** The routes of the users: `bootstrap/routes.ts` lists them in a version. */
export function usersRoutes(app: App): RouteList {
  const users = new UserController(new UserService(app.storage));

  return [
    route
      .get('/users')
      .summary('List the users')
      .query(ListUsersParams)
      .returns(pageOf(UserResponse))
      .handle(users.list),
    route.post('/users').summary('Create a user').body(CreateUserParams).creates(UserResponse).handle(users.create),
    route.get('/users/{id:int}').summary('Show a user').returns(UserResponse).handle(users.show),
  ];
}
```

### The routes file

`bootstrap/routes.ts` lists the domains that each version serves:

```ts
const v1: readonly Routes[] = [usersRoutes, productsRoutes];

export function api(config: Config): App {
  return createApp(config)
    .version(1, ...v1)
    .seeds(seedUsers, seedProducts);
}
```

Every route of a version is served under its prefix, so the `/users` route above answers on `/v1/users`. The
application takes these calls. The ones about the domains go in `bootstrap/routes.ts`, and what every domain shares in
`bootstrap/app.ts`:

| Call | File | Effect |
| --- | --- | --- |
| `.version(1, usersRoutes, ...)` | `routes.ts` | Serves the routes of these domains under `/v1`, see [Versioning](./versioning) |
| `.deprecate(1, { since, sunset, link })` | `routes.ts` | Announces the end of a version, and links the page that explains it |
| `.routes(webhooksRoutes)` | `routes.ts` | Serves routes outside every version, such as the webhook of a provider |
| `.seeds(seedUsers)` | `routes.ts` | Names the [seeds](./database#seeding) that `orbel db seed` runs, in order |
| `.use(...)` | `app.ts` | Runs [middleware](./middleware) around every route |
| `.sessionStore(...)` | `app.ts` | Keeps the [sessions](./sessions#several-servers) in a store that several servers share |

### Available methods

Orbel has a function for each HTTP method an API needs. Each one starts a route, and `handle` ends it:

```ts
route.get(path).handle(handler);
route.post(path).handle(handler);
route.put(path).handle(handler);
route.patch(path).handle(handler);
route.delete(path).handle(handler);
```

The handler is a function that takes the [input](./validation), and gives a [response](./responses). It is most often a
method of the [controller](./controllers) of the domain. TypeScript checks it against the schemas of the route: a
handler that reads a field that the route does not take, or gives a value that is not the one of `returns`, does not
compile.

You never declare `HEAD` or `OPTIONS` routes yourself. A `HEAD` request is served by the `GET` route of the same
path, without the body, and Orbel answers `OPTIONS` for every known path.

> [!NOTE]
> The routes are checked when the application starts. A path declared twice, or two options that contradict each other,
> stops the start with a message that names the route, so the mistake is found before the first request.

## Route parameters

A segment wrapped in braces captures a part of the path:

```ts
route.get('/users/{id:int}').summary('Show a user').returns(UserResponse).handle(users.show),
```

The handler receives it in `params`, under the same name:

```ts
readonly show = ({ params }: Context<{ params: ById }>): Promise<User> => this.#service.find(params.id);
```

`ById` is the type that Orbel gives for `{ id: number }`. A parameter has one of three types, and a request whose
segment does not match it receives a `404`, before your code runs:

| Parameter | Matches | Type of the value |
| --- | --- | --- |
| `{id:int}` | An integer from 0, written without a leading zero | `number` |
| `{key:uuid}` | A UUID | `string` |
| `{slug}` | Any single segment | `string` |

The same types appear in the OpenAPI document, so the clients of your API see them too.

## Describing a route

The calls between the path and `handle` complete the contract of the endpoint:

```ts
route
  .patch('/users/{id:int}')
  .summary('Change a user')
  .body(UpdateUserParams)
  .returns(UserResponse)
  .precondition()
  .handle(users.update),
```

| Option | Effect |
| --- | --- |
| `summary` | What the endpoint does, shown in OpenAPI and to MCP clients |
| `query`, `body` | The schema of the query string, of the body, see [Validation](./validation) |
| `returns`, `creates`, `accepts` | The schema of the answer: `200`, `201` or `202`. Without one, `204` |
| `requireSession` | Answers `401` without a valid [session](./sessions) |
| `precondition` | Gives [`If-Match`](./http#concurrent-changes-with-if-match) to the handler, which checks it |
| `requirePrecondition` | Also answers `428` to a write without `If-Match` |
| `idempotent` | Runs a request once, however many times it is sent, see [Idempotent requests](./idempotency) |
| `cache` | Lets clients reuse the answer of a `GET` for a while, in seconds: `.cache(3600)` |
| `header` | Describes a header of the response in OpenAPI: `.header('X-Total', 'How many rows')` |
| `use` | Runs [middleware](./middleware) around this route only |
| `maxBody` | The largest body, JSON or form, in bytes: `.maxBody(1 << 20)` for 1 MiB. JSON stops at 128 KiB by default |
| `mcp` | Exposes the route as a tool of the [MCP](./mcp) endpoint |

> [!TIP]
> Give every route a `summary`. It is the first thing a reader of your OpenAPI document and an AI agent see of
> the endpoint.

## Route groups

A group shares a prefix, a session or middleware between several routes, so you write them once. It is one element of
the list of a domain:

```ts
return [
  route.get('/products').summary('List the products').returns(pageOf(ProductResponse)).handle(products.list),
  route
    .group('/products/{id:int}')
    .requireSession(app.sessions(SignedIn))
    .routes((product) => [
      product
        .patch('')
        .summary('Change a product')
        .body(UpdateProductParams)
        .returns(ProductResponse)
        .precondition()
        .handle(products.update),
      product.delete('').summary('Delete a product').precondition().handle(products.delete),
    ]),
];
```

Groups may be nested: the prefix and the middleware of the outer group come first.

## Standard handlers

Some endpoints do not answer JSON, such as a file to download or the metrics of a library. Their handler gives a
standard `Response`, which Orbel sends as it is:

```ts
/** Sends the metrics of the process. */
readonly show = async (): Promise<Response> =>
  new Response(await this.#registry.metrics(), { headers: { 'Content-Type': 'text/plain' } });
```

The route is declared like any other, without a schema of an answer. To serve it outside every version, list its domain
in `routes`:

```ts
return createApp(config)
  .routes(metricsRoutes)
  .version(1, ...v1);
```

It keeps the rest of the contract: its parameters are typed, and it may require a session.

## How requests are matched

A text of a path wins over a parameter, whatever the order of the list: `/users/me` is never taken for `/users/{name}`.
When no route matches, Orbel answers with an error that follows the HTTP specification:

| Request | Answer |
| --- | --- |
| `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | The route of that method |
| `HEAD` | The `GET` route, without the body |
| `OPTIONS` | `204` with an `Allow` header listing the methods of the path |
| Another method on a known path | `405` with an `Allow` header |
| An unknown path | `404` |

## Listing your routes

The `routes` command prints every route of the application, with its method, path, version, handler and summary:

```bash
orbel routes
```

When a script or an AI agent reads the list, ask for JSON instead. Each route then carries the schema of its input:

```bash
orbel routes --json
```
