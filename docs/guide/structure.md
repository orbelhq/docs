# Project structure

A project created from `orbel/php` holds:

| Path | What it holds |
| --- | --- |
| `routes/v1.php` | Version 1 of the API: one line per endpoint, served under `/v1` |
| `src/` | Your code, namespace `App\`, one folder per business domain (`src/Users/`) |
| `tests/Feature/` | HTTP tests, run without a server |
| `config/*.php`, `.env` | Configuration |
| `bootstrap/app.php` | Builds the application once per worker: global middleware go here |
| `public/index.php` | HTTP entry point |
| `orbel` | The command line of the project |
| `storage/` | JSON data, cache and logs |
| `compose.yaml`, `.devcontainer/` | Docker, written by Capsule |
| `AGENTS.md`, `.ai/skills/`, `.mcp.json` | Instructions and tools for AI coding agents |

## Domains and names

A domain is a plural folder in `src/`; every file in it is named after the singular model.

| Element | Name | Example |
| --- | --- | --- |
| Folder | Plural, PascalCase | `src/Users/` |
| Model | Singular | `User` |
| Repository | Model + `Repository` | `UserRepository` |
| Resource | Model + `Resource` | `UserResource` |
| Controller | Model + `Controller` | `UserController` |
| Table | Plural, snake_case | `users` |
| Route | Plural, kebab-case | `/v1/users/{id}` |

A domain never imports another domain directly: it receives a service through its constructor. There
is no provider to write: the container builds every class from its constructor types.

## Worker mode

In production, FrankenPHP keeps the application in memory and serves many requests with it. The
application is built once per worker, so code never keeps request data in a static property or a
global: everything a request needs comes through the controller arguments.
