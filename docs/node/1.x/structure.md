# Directory structure

## Introduction

A new Orbel project gives you a structure organised by business domain. `src/` holds your domains, and starts without
any. Each domain is one folder, and every file in it is named after its role, so you, your team and AI agents always
know where a piece of code goes.

## The root directory

| Path | What it holds |
| --- | --- |
| `bootstrap/` | What [every domain shares](#the-bootstrap-directory), and the list of the domains |
| `src/` | Your domains, a folder each |
| `src/main.ts`, `src/orbel.ts` | The program of the API, and the command line of the project |
| `database/migrations/` | The tables, one `.sql` file per change |
| `database/seeds/` | [Fake rows](./database#seeding) to load in development, a numbered file per domain |
| `tests/feature/`, `tests/unit/` | The tests that call the API without a server, a file per domain, and those of the rules of a domain |
| `.env` | The [configuration](./configuration) of your machine |
| `storage/` | The SQLite database, the cache and the uploads |
| `Dockerfile`, `compose.yaml` | The [Docker](./docker) image and environment |
| `AGENTS.md`, `.ai/skills/`, `.mcp.json` | Instructions and tools for [AI coding agents](./ai-agents) |

There is no `config/` folder. What changes from one server to another is in `.env`, and what does not is code.
`orbel check` refuses code anywhere else than in `bootstrap/`, `src/`, `database/` and `tests/`, a file that nothing
imports, and a name that says nothing, such as `utils.ts` or `helper.ts`.

## The `bootstrap` directory

The `bootstrap` folder holds the plumbing of the API. `app.ts` says what every domain shares:

```ts
/** What every domain shares: the middlewares, the first one outermost, and the limit of each client. */
export function createApp(config: Config): App {
  return new App(config).use(throttle({ requests: 60, seconds: 60 }));
}
```

`routes.ts` lists the domains of each version:

```ts
/** Version 1 of the API, served under /v1: the routes of each domain, that `orbel make resource` adds. */
const v1: readonly Routes[] = [usersRoutes];

/** The API: the domains of each version. */
export function api(config: Config): App {
  return createApp(config).version(1, ...v1);
}
```

| Path | Holds |
| --- | --- |
| `bootstrap/app.ts` | The [middleware](./middleware), the [limit](./rate-limiting) of each client, the driver of the [database](./database) |
| `bootstrap/routes.ts` | The domains of each [version](./routing#the-routes-file) |
| `bootstrap/middleware/` | The middleware of your project, when it has some |

## The `src` directory

The `src` directory holds one folder per business domain, such as `src/users`. A folder is plural, and the name of a
file is the model, then its role:

```text
src/users/
├── user.routes.ts       the list of its endpoints
├── user.controller.ts   what answers each endpoint
├── user.params.ts       what a client sends, a schema per route
├── user.response.ts     the JSON of a user, the public contract
├── user.service.ts      the use cases, on the table of the users
└── user.ts              the model: what is stored, and its business rules
```

`orbel make resource` and `orbel make api` write these files. A domain may add a file of its own beside them, such as
the client of another API, `src/orders/payments.ts`.

A project that names these files by their role alone, `service.ts`, as versions 1.0 and 1.1 wrote them, changes nothing:
`orbel check` holds both names to the same rules.

### The role of each file

A request goes down one path: the routes name the method of the controller, the controller calls the service, and the
service reads and writes the model. HTTP stays in the controller and SQL stays in the service, so a business rule can be
read, tested and called without either.

`orbel check` holds each file to its role, and names the line that leaves it:

| File | Holds | Never uses |
| --- | --- | --- |
| `user.routes.ts` | `usersRoutes`, the list of its endpoints | SQL; it only gives the storage to the service |
| `user.controller.ts` | `UserController`, what answers each endpoint | The storage |
| `user.params.ts` | The input, with its rules | HTTP, the storage, any other role |
| `user.response.ts` | `UserResponse`, the public JSON | The storage, the service |
| `user.service.ts` | `UserService`, the use cases | HTTP, the response |
| `user.ts` | What is stored, and its business rules | HTTP, the storage, any other role |
| `receipt.job.ts` | A [background job](./jobs): its name and its payload | HTTP, the storage, the response |
| `user.jobs.ts` | The handlers of the jobs, which call the service | HTTP, the storage, the response |

Only the service, and a file of queries that it calls, read the tables. The service gives neither its table nor its
storage: it answers the model, with a method for each need. Kysely, a driver such as `pg` and an
[ORM](./database#using-an-orm) follow the same rule.

The same names run through the whole project:

| Element | Name | Example |
| --- | --- | --- |
| Folder | Plural, kebab-case | `src/users`, `src/order-lines` |
| Model | Singular | `User` |
| File | Model + role, kebab-case | `user.service.ts`, `order-line.controller.ts` |
| Service, controller, response | Model + role | `UserService`, `UserController`, `UserResponse` |
| Routes | Folder + `Routes` | `usersRoutes` |
| Params | Verb + model + `Params` | `CreateUserParams`, `ListUsersParams` |
| Table | Plural, snake_case | `users`, `order_lines` |
| Route | Plural, kebab-case | `/v1/users/{id:int}`, `/v1/order-lines` |
| JSON field | snake_case | `created_at` |

### When a domain grows

Start flat. When the rules of a domain weigh more than its storage, it may hold four folders instead, `domain`,
`application`, `infrastructure` and `http`: see [Domains in layers](./layers). Both forms live side by side in one
project.

## Several domains

A domain talks to another one through its service, with its params and its model, never through its table. There is no
container: each value is built where it is used, by a call that you can read. The service of the orders takes that of
the products in its constructor:

```ts
constructor(storage: Storage, products: ProductService) {
  this.#storage = storage;
  this.#table = storage.table('orders', Order);
  this.#products = products;
}
```

The `ordersRoutes` function builds both:

```ts
const orders = new OrderController(new OrderService(app.storage, new ProductService(app.storage)));
```

`orbel check` refuses a domain that uses the controller, the response or the routes of another one.

## TypeScript without a build

Node.js removes the types and runs the rest. So a project uses only the TypeScript that has nothing to generate: the
compiler refuses an `enum`, a `namespace` and a parameter property. An import names its file with its extension,
`./user.service.ts`, and a type is imported with `import type`.

A schema and its type have the same name. Zod checks the values, and TypeScript reads the type:

```ts
export const User = z.object({ id: z.int(), email: z.string(), name: z.string(), active: z.boolean() });

export type User = z.infer<typeof User>;
```

## One process, many requests

The API is one process that answers many requests at once. The controllers and the services are built once, when it
starts, and every request shares them, so they never keep the data of a request. Everything a request needs reaches your
code through its arguments.

The API serves until the process gets an interrupt or a `SIGTERM`. It then lets the requests in flight finish, for
`SHUTDOWN_TIMEOUT` seconds at most, and closes the database. Every hour, a running API deletes the expired entries of
its cache and the expired idempotency keys.
