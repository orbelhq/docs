# Installation

## Meet Orbel

Orbel is a framework for JSON APIs that are built to run in production. Your code is organised by business domain, and
an application answers JSON only: the one HTML page, `/docs`, is a development tool, served in debug only.

You declare each endpoint in one line and write its input and its output as typed classes. Orbel reads the types and
takes care of the rest of the contract: validation, errors in the RFC 9457 format, versioned routes, an OpenAPI
document and an MCP server for AI agents. A project starts with strict checks, so the code an AI agent writes is held to
the same rules as yours.

## Creating an Orbel project

### Installing the `orbel` command

Before creating your first project, install the `orbel` command. It creates new projects, and inside a
project it runs the commands of that project:

::: code-group

```bash [Homebrew]
brew install orbelhq/tap/orbel
```

```bash [Script (Linux, macOS)]
curl -fsSL \
  https://raw.githubusercontent.com/orbelhq/cli/0.x/install.sh | sh
```

:::

On Windows, download `orbel-windows-x86_64.exe` from the
[latest release](https://github.com/orbelhq/cli/releases/latest) and save it as `orbel.exe` in a folder of your
`PATH`. Later, `orbel self-update` installs the latest release for you.

### Creating the project

Once the command is installed, create a project, add its first domain, create its table and start it:

```bash
orbel new my-api
cd my-api
orbel make resource Product name:string price:number
orbel migrate
orbel up -d
```

You need PHP 8.4 or later, 64-bit, with the `pdo_sqlite` extension, and Composer to create the project, and Docker for
`orbel up`: the web server runs in a container, so you do not install it. The database is a SQLite file of the project.
When it is done, your API answers on `http://localhost:8000`. Try the endpoint that you just added:

```bash
curl -X POST http://localhost:8000/v1/products \
  -H 'Content-Type: application/json' \
  -d '{"name": "Lamp", "price": 49.9}'
```

```json
{"data": {"id": 1, "name": "Lamp", "price": 49.9}}
```

A new project is empty: `src/` holds your domains and nothing else, and only `GET /health` and `GET /ready` answer before
you add one. The [examples](https://github.com/orbelhq/php/tree/main/examples) of the skeleton show two finished domains.

> [!TIP]
> Without the `orbel` command, Composer creates the same project: `composer create-project orbel/php my-api`. Its
> commands then start with `./orbel`. Every command in this documentation is written as `orbel <command>`.

### Running without Docker

You may also skip Docker. Start the PHP built-in server instead:

```bash
orbel serve
```

## Checking your work

Every project comes with one command that tells you whether a change is done:

```bash
orbel check
```

It runs the code style, PHPStan at its maximum level and the tests. A change is done when it passes, and the
continuous integration of every new project runs the same checks, then `composer audit`, which looks for the
known security flaws of your packages.

Through PHPStan, the command also holds the code to the limits of Orbel: the size of each function and file, the
depth of nesting, the names, and the [role](./structure#the-role-of-each-file) of each file of a domain. It refuses
anything that turns a check off, such as a `@phpstan-ignore` comment or a skipped test: fix the code instead.

| Measure | Limit |
| --- | --- |
| Paths through a function (cyclomatic complexity) | 5 |
| Statements in a function | 12 |
| Lines of a function | 20 |
| Nesting of blocks | 2 |
| Parameters of a function or a constructor | 3 |
| Lines of a file, characters of a line | 300, 120 |

## Before going online

The routes that `orbel make resource` writes are open to anyone. Before you put the API on a server:

- Protect the routes that change data with a [session](./sessions).
- Set `APP_ENV=production` and list the names of the API in [`APP_HOSTS`](./http#host-and-production).
- Build the [production image](./docker#building-the-production-image), or choose another [server](./structure#servers).
- Behind a proxy, set [`TRUSTED_PROXIES`](./rate-limiting#behind-a-proxy): without it, all clients share one rate limit.

## Next steps

Now that your project runs, you may want to learn how it is configured and laid out:

- [Configuration](./configuration)
- [Directory structure](./structure)
- [Your first endpoint](./first-endpoint)
