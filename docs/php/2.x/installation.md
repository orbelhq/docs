# Installation

## Meet Orbel

Orbel is a framework for JSON APIs that are built to run in production. Your code is organised by business domain, and
an application answers JSON only: the one HTML page, `/docs`, is a development tool, served in debug only.

You declare each endpoint in one line, with the rules of its input, and Orbel takes care of the rest of the contract:
validation, errors in the RFC 9457 format, versioned routes, an OpenAPI document and an MCP server for AI agents. A
project starts with strict checks, so the code an AI agent writes is held to the same rules as yours.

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

Once the command is installed, create a project and start it:

```bash
orbel new my-api
cd my-api
orbel up
```

You need PHP 8.4 or later and Composer to create the project, and Docker for `orbel up`: the web server and the
databases run in containers, so you install none of them. When it is done, your API answers on
`http://localhost:8000`. You may try the example endpoint that every new project ships with:

```bash
curl -X POST http://localhost:8000/v1/users \
  -H 'Content-Type: application/json' \
  -d '{"email": "ada@example.com", "name": "Ada"}'
```

```json
{"data": {"id": 1, "email": "ada@example.com", "name": "Ada"}}
```

> [!NOTE]
> `orbel new` creates a project on the latest version of Orbel, so start with the
> [3.x guide](/php/3.x/installation). This guide is for the projects already on 2.x.

> [!TIP]
> Without the `orbel` command, Composer creates the same project: `composer create-project orbel/php my-api`.
> Every command in this documentation is written as `orbel <command>`.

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
continuous integration of every new project runs the same command, so what passes on your machine passes there.

Through PHPStan, the command also holds the code to the limits of Orbel: the size of each function and file, the
depth of nesting, the names, the layers of each module, and the [modules](./structure#modules) that each module may
use. It refuses anything
that turns a check off, such as a `@phpstan-ignore` comment, an `ignoreErrors` setting or a skipped test: fix the
code instead.

## Next steps

Now that your project runs, you may want to learn how it is configured and laid out:

- [Configuration](./configuration)
- [Directory structure](./structure)
- [Your first endpoint](./first-endpoint)
