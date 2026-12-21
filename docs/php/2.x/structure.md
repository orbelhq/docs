# Directory structure

## Introduction

A new Orbel project gives you a structure that fits a JSON API of any size. Each business domain has its own
folder, and every file in it is named after the domain, so you, your team and AI agents always know where a piece
of code goes.

## The root directory

| Path | What it holds |
| --- | --- |
| `routes/` | One file per version of the API: `routes/v1.php` is served under `/v1` |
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
├── User.php                        the model
├── Users.php                       the façade: one method per use case
├── Application/
│   └── UserRepository.php          reads and writes users
└── Interface/
    ├── UserResource.php            the JSON shape of a user
    └── UserController.php          the endpoints
```

The two layers keep the module tidy. `Interface` holds what faces the clients of the API, the controller and its
resource. `Application` holds the code behind the use cases, such as the repository. The model and the façade sit
at the root of the module, between the two.

The same names run through the whole project:

| Element | Name | Example |
| --- | --- | --- |
| Folder | Plural, PascalCase | `src/Users/` |
| Model | Singular | `User` |
| Façade | Plural | `Users` |
| Repository | Model + `Repository` | `Application/UserRepository` |
| Resource | Model + `Resource` | `Interface/UserResource` |
| Controller | Model + `Controller` | `Interface/UserController` |
| Table | Plural, snake_case | `users` |
| Route | Plural, kebab-case | `/v1/users/{id}` |

## Modules

A module only talks to another module through its façade. The controller of `Orders` may call `Users::find()`, but
it never names `App\Users\Application\UserRepository`. The container builds every class from the types of its
constructor, so the façade reaches the controller with no provider to write.

`phpstan.neon.dist` lists the modules of the project, each with the modules it may use:

```yaml
parameters:
    orbel:
        modules:
            App\Users: []
            App\Orders: [App\Users]
```

`orbel check` refuses a class of another module that this map does not allow, a class of its `Interface` or
`Application` layer, and a map whose modules depend on each other in a cycle. When you add a module, add its line
to the map.

## Worker mode

In production, FrankenPHP keeps the application in memory and serves many requests with it. The application is
built once per worker, so your code should never keep the data of a request in a static property or a global
variable. Everything a request needs reaches your controller through its arguments.
