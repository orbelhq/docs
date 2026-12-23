# Installation

## Meet Orbel

Orbel is a framework for JSON APIs that are built to run in production. Your code is organised by business domain, and
an application answers JSON only: the one HTML page, `/docs`, is a development tool, served in debug only.

You declare each endpoint in one line, and its typed handler gives the input and the output of the route. From there,
Orbel takes care of the rest of the contract: validation, errors in the RFC 9457 format, versioned routes, an OpenAPI
document and an MCP server for AI agents. A project starts with strict checks, so the code an AI agent writes is held
to the same rules as yours.

Orbel for Go needs Go 1.26.12 or later and Git. With Docker, Go is only needed to write code.

## Creating an Orbel project

### Installing the `orbel` command

Before creating your first project, install the `orbel` command. It creates new projects, and inside a project it
runs the commands of that project:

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
`PATH`.

### Creating the project

> [!NOTE]
> `orbel new` creates a project on the latest version of Orbel, so start with the
> [2.x guide](/go/2.x/installation). This guide is for the projects already on 1.x.

Once the command is installed, create a Go project and start it:

```bash
orbel new my-api --lang=go
cd my-api
orbel serve
```

Your API answers on `http://localhost:8000`. You may try the example endpoint that every new project ships with:

```bash
curl -X POST http://localhost:8000/v1/users \
  -H 'Content-Type: application/json' \
  -d '{"email": "ada@example.com", "name": "Ada"}'
```

```json
{"data": {"id": 1, "email": "ada@example.com", "name": "Ada"}}
```

### Without the `orbel` command

You may also clone the skeleton and run its own command with `go run`:

```bash
git clone --branch 1.x https://github.com/orbelhq/go my-api
cd my-api
cp .env.example .env
go run ./cmd/orbel serve
```

`go run ./cmd/orbel` takes the same arguments as `orbel` everywhere in this guide.

### Running with Docker

To run the API in a container instead, use the `up` command:

```bash
orbel up
```

It builds a small image and serves the API on `http://localhost:8000`. See [Docker](./docker).

## Checking your work

Every project comes with one command that tells you whether a change is done:

```bash
orbel check
```

It runs gofmt, go vet, golangci-lint, the strict rules and the tests with the race detector. A change is done when
it passes, and the continuous integration of every new project runs the same command.

## Next steps

Now that your project runs, you may want to learn how it is configured and laid out:

- [Configuration](./configuration)
- [Directory structure](./structure)
- [Your first endpoint](./first-endpoint)
