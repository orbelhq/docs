# Middleware

## Introduction

Middleware inspect and filter the requests that reach your application. A middleware may refuse a request that does not
say who sends it, limit how often a client calls the API, or add a header to every response. An Orbel middleware is a
function on the standard `Request` and `Response` of the platform.

## Defining middleware

A middleware either answers, or calls `next` to let the rest answer. Write yours in `bootstrap/middleware`. This one
only lets the requests that name their client through:

```ts
// bootstrap/middleware/require-client.ts
import { type Exchange, type Next, Problem } from '@orbel/framework';

/** Refuses a request that does not name its client. */
export function requireClient({ request }: Exchange, next: Next): Promise<Response> {
  if (request.headers.get('X-Client') === null) {
    throw new Problem(403, 'Name your client in X-Client.');
  }

  return next();
}
```

The client of a refused request receives problem details, as for any other error of the API. A middleware may also
change the answer of the rest:

```ts
/** Says in every answer which server gave it. */
export async function nameServer(_exchange: Exchange, next: Next): Promise<Response> {
  const response = await next();

  response.headers.set('X-Server', hostname());

  return response;
}
```

The exchange holds the `request`, its `url`, the `address` of the client and the `id` of the request. A rule that needs
the [session](./sessions#checking-a-role), a table or a domain is no work for a middleware: write it in the controller
or in the service. `orbel check` refuses the storage and the domains in `bootstrap/middleware`.

> [!WARNING]
> Every request goes through the same middleware. Never store the data of a request in a variable of its file.

## Registering middleware

### Around some routes

To run a middleware around one route, add it with the `use` method of the route:

```ts
route
  .post('/sessions')
  .summary('Sign in')
  .body(SignInParams)
  .returns(TokenResponse)
  .use(throttle({ requests: 5, seconds: 60 }))
  .handle(accounts.signIn),
```

For several routes, a [group](./routing#route-groups) writes it once:

```ts
route
  .group('/admin')
  .requireSession(app.sessions(SignedIn))
  .use(requireClient)
  .routes((admin) => [
    admin.get('/stats').summary('Show what each user spent').returns(StatsResponse).handle(stats.show),
  ]),
```

They run after the route is found, in the order that you write them, before the session, the validation and the
controller.

### Around every route

To run a middleware for every request, register it in `bootstrap/app.ts`, the first one outermost:

```ts
return new App(config)
  .use(cors({ origins: ['https://app.example.com'] }))
  .use(throttle({ requests: 60, seconds: 60 }));
```

These run before the route is found, so they see every response, the errors included (`404`, `405`, `422`). Only `GET
/health`, `GET /ready`, the `421` to an unknown host and, in debug, `/docs` and `/openapi.json` answer before them.

## Built-in middleware

| Middleware | Page |
| --- | --- |
| `cors({ origins, credentials })` | [CORS](./cors) |
| `throttle({ requests, seconds })` | [Rate limiting](./rate-limiting) |
