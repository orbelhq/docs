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

The `src` directory holds one folder per business domain, such as `src/Users`. A domain folder is plural, and
every file inside it is named after the singular model:

```text
src/Users/
├── User.php               the model
├── UserRepository.php     reads and writes users
├── UserResource.php       the JSON shape of a user
└── UserController.php     the endpoints
```

The same names run through the whole project:

| Element | Name | Example |
| --- | --- | --- |
| Folder | Plural, PascalCase | `src/Users/` |
| Model | Singular | `User` |
| Repository | Model + `Repository` | `UserRepository` |
| Resource | Model + `Resource` | `UserResource` |
| Controller | Model + `Controller` | `UserController` |
| Table | Plural, snake_case | `users` |
| Route | Plural, kebab-case | `/v1/users/{id}` |

A domain never imports another domain directly. It receives the service it needs through its constructor, and
the container builds every class from the types of its constructor, so there is no provider to write.

## Worker mode

In production, FrankenPHP keeps the application in memory and serves many requests with it. The application is
built once per worker, so your code should never keep the data of a request in a static property or a global
variable. Everything a request needs reaches your controller through its arguments.
