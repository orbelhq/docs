# Directory structure

## Introduction

A new Orbel project gives you a structure organised by business domain. Each domain has its own folder, and every file
in it is named after the domain, so you, your team and AI agents always know where a piece of code goes.

## The root directory

| Path | What it holds |
| --- | --- |
| `routes/` | `routes/api.php` lists the domains that each version serves, one line each; the routes of a domain are in its `Interface` layer, such as `src/Users/Interface/UserRoutes.php` |
| `src/` | Your code, in the `App\` namespace, one folder per business domain |
| `tests/Feature/` | HTTP tests, run without a server |
| `config/`, `.env` | The [configuration](./configuration) |
| `bootstrap/app.php` | Builds the application: global middleware are registered here |
| `database/seeds/` | Rows to load in development |
| `public/index.php` | The HTTP entry point |
| `orbel` | The command line of the project |
| `storage/` | JSON data, cache and uploads |
| `compose.yaml`, `.devcontainer/` | The Docker environment, written by [Capsule](./docker) |
| `AGENTS.md`, `.ai/skills/`, `.mcp.json` | Instructions and tools for [AI coding agents](./ai-agents) |

## The `src` directory

The `src` directory holds one module per business domain, such as `src/Users`. A module folder is plural, and every
file inside it is named after the singular model:

```text
src/Users/
├── Users.php                       the façade: what the other modules may use
├── Interface/
│   ├── UserController.php          the endpoints
│   ├── UserRoutes.php              the routes of the domain
│   └── UserResource.php            the JSON shape of a user
├── Application/
│   └── UserService.php             the use cases
├── Domain/
│   └── User.php                    the model
└── Infrastructure/
    └── UserRepository.php          reads and writes users
```

Every module has its façade at its root and these four layers, as `make:resource` and `make:api` write them.
`Interface` holds what faces the clients of the API, the controller, its routes and its resource; it calls `Application`, the
use cases, which calls `Infrastructure`, the storage; each may use `Domain`, the model.

`orbel check` holds the layers of every module, and names the class that breaks them and where to move its code:

| Layer | Uses | Alone to use |
| --- | --- | --- |
| The façade | `Application`, `Domain`, `Interface`, and the router to give its routes | |
| `Interface` | `Application`, `Domain` | A request, a response, a middleware, a resource, the router |
| `Application` | `Infrastructure`, `Domain` | |
| `Infrastructure` | `Domain` | SQL, PDO, the repositories, `Storage` |
| `Domain` | No other layer | |

A layer never calls the façade of its own module. A class of `Infrastructure` may send a request to another API and
read its response, and a file of `routes/` calls a controller, never a service or a repository.

The same names run through the whole project:

| Element | Name | Example |
| --- | --- | --- |
| Folder | Plural, PascalCase | `src/Users/` |
| Model | Singular | `User` |
| Façade | Plural | `Users` |
| Service | Model + `Service` | `Application/UserService` |
| Repository | Model + `Repository` | `Infrastructure/UserRepository` |
| Resource | Model + `Resource` | `Interface/UserResource` |
| Controller | Model + `Controller` | `Interface/UserController` |
| Table | Plural, snake_case | `users` |
| Route | Plural, kebab-case | `/v1/users/{id}` |

## Modules

A module only talks to another module through its façade. The service of `Orders` may call `Users::find()`, but it
never names `App\Users\Infrastructure\UserRepository`. The container builds every class from the types of its
constructor, so the façade reaches the service with no provider to write.

`phpstan.neon.dist` lists the modules of the project, each with the modules it may use:

```yaml
parameters:
    orbel:
        modules:
            App\Users: []
            App\Orders: [App\Users]
```

`orbel check` refuses a class of another module that this map does not allow, a class of its `Interface`,
`Application` or `Infrastructure` layer, and a map whose modules depend on each other in a cycle. List every
module: one that the map does not list uses no other module, but each module of the map may use it.

## Worker mode

In production, FrankenPHP keeps the application in memory and serves many requests with it. The application is
built once per worker, so your code should never keep the data of a request in a static property or a global
variable. Everything a request needs reaches your controller through its arguments.
