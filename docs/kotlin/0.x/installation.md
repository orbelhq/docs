# Installation

## Meet Orbel

Orbel is a framework for JSON APIs, organised by business domain. An application answers JSON only.

You declare each endpoint once, as a route and a typed function. The types of the function are the contract: Orbel reads
them to validate the input, to shape the answer and to write the OpenAPI document. It also takes care of the errors in
the RFC 9457 format and of the versions of the routes. A project starts with strict checks, so the code that an AI agent
writes is held to the same rules as yours.

Orbel uses what Kotlin gives: coroutines for what waits, value classes for the ids, sealed classes for the errors, and
`kotlinx.serialization` for the JSON, without reflection at run time.

> [!WARNING]
> Orbel for Kotlin is a release candidate. Try it on a real project, and wait for `0.1.0` before production.
> [Releases](./releases#what-is-not-there-yet) lists what is missing.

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
`PATH`. Run it from Git Bash, as the project starts its commands with a shell script.

> [!NOTE]
> Kotlin projects need version 0.4.0 of the command or later. `orbel self-update` installs the latest release.

### Creating the project

Once the command is installed, create a Kotlin project, add its first domain, create its table and start it:

```bash
orbel new my-api --lang=kotlin
cd my-api
orbel make resource Product name:string price:number
orbel migrate
orbel serve
```

You need a JDK 21, and Git. The project holds its own Gradle, which downloads Kotlin and Orbel on the first command: that
one takes a few minutes. The database is a SQLite file of the project, with nothing to install. When it is done, your API
answers on `http://localhost:8000`. Try the endpoint that you just added:

```bash
curl -X POST http://localhost:8000/v1/products \
  -H 'Content-Type: application/json' \
  -d '{"name": "Lamp", "price": 49.9}'
```

```json
{"data": {"id": 1, "name": "Lamp", "price": 49.9}}
```

The sources of a new project start with the package `app`. Give it [a name of your own](./structure#packages) before you
add domains:

```bash
orbel package com.acme.shop
```

A new project is empty: `src/main/kotlin/` holds your domains and the file that starts the program, and only
`GET /health`, `GET /ready` and `GET /openapi.json`, in debug, answer before you add one. The
[examples](https://github.com/orbelhq/kotlin/tree/0.x/examples) of the skeleton show two finished domains.

> [!TIP]
> The command of a project builds it first, so `orbel serve` always runs your last code. Stop it and start it again after
> a change.

### Without the `orbel` command

You may also clone the skeleton and run its own command, `./orbel`:

```bash
git clone --depth 1 https://github.com/orbelhq/kotlin my-api
cd my-api
rm -rf .git examples
git init
cp .env.example .env
./orbel serve
```

`./orbel` takes the same arguments as `orbel` everywhere in this guide.

### Running with Docker

To run the API in a container instead, use Docker Compose. It builds the image, applies the migrations and starts the
API:

```bash
docker compose up --build
```

## Checking your work

Every project comes with one command that tells you whether a change is done:

```bash
orbel check
```

It runs ktlint, detekt, the rules of Orbel and the tests. The compiler treats its warnings as errors. A change is done
when the command passes, and the continuous integration of every new project runs the same checks.

The command also holds the code to the limits of Orbel. It refuses anything that turns a check off, such as
`@Suppress`: fix the code instead.

| Measure | Limit |
| --- | --- |
| Paths through a function (cyclomatic complexity) | 5 |
| Lines of a function, without the blank ones and the comments | 20 |
| Nesting of blocks | 2 |
| Parameters of a function or of a constructor | 3 |
| Lines of a file, characters of a line | 300, 140 |

The parameters of a `data class` and the lines of a list of routes do not count: they declare, and decide nothing. The
command also refuses `!!`, `runCatching` around code that may suspend, and a cycle between two domains.

## Before going online

Wait for `0.1.0` before production. When you show your API to others, on a test server for example:

- Protect the routes that change data with a [session](./sessions): those that `orbel make resource` writes are open to
  anyone.
- Set `APP_ENV=production` and list the names of the API in [`APP_HOSTS`](./http#host-and-production).
- Build the [image](./docker#building-the-image), or run the project [without Docker](./docker#running-without-docker).
- Behind a proxy, set [`TRUSTED_PROXIES`](./rate-limiting#behind-a-proxy): without it, all clients share one rate limit.

## Next steps

Now that your project runs, you may want to learn how it is configured and laid out:

- [Configuration](./configuration)
- [Directory structure](./structure)
- [Your first endpoint](./first-endpoint)
