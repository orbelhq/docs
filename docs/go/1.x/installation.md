# Installation

Orbel for Go needs Go 1.26.12 or later and Git. With Docker, Go is only needed to write code.

## Install the `orbel` command

The `orbel` command creates projects and runs the commands of the project you are in.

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
[latest release](https://github.com/orbelhq/cli/releases/latest), save it as `orbel.exe` in a folder of
your `PATH`.

## Create a project

```bash
orbel new my-api --lang=go
cd my-api
orbel serve
```

Your API answers on `http://localhost:8000`. Try the example endpoint:

```bash
curl -X POST http://localhost:8000/v1/users \
  -H 'Content-Type: application/json' \
  -d '{"email": "ada@example.com", "name": "Ada"}'
```

```json
{"data": {"id": 1, "email": "ada@example.com", "name": "Ada"}}
```

Without the `orbel` command, clone the skeleton and run its command with `go run`:

```bash
git clone https://github.com/orbelhq/go my-api
cd my-api
cp .env.example .env
go run ./cmd/orbel serve
```

`go run ./cmd/orbel` takes the same arguments as `orbel` everywhere in this guide.

## With Docker

```bash
orbel up
```

It builds a small image and serves the API on `http://localhost:8000`. See [Docker](./docker).

## Check your work

```bash
orbel check
```

It runs gofmt, go vet, golangci-lint, the strict rules and the tests with the race detector. A change is
done when it passes; the CI of every new project runs the same command.
