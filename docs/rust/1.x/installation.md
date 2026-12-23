# Installation

## Meet Orbel

Orbel is a framework for JSON APIs that are built to run in production. Your code is organised by business domain, and
an application answers JSON only: the one HTML page, `/docs`, is a development tool, served in debug only.

You declare each endpoint in one line, and the types of its handler give the input and the output of the route. From
there, Orbel takes care of the rest of the contract: validation, errors in the RFC 9457 format, versioned routes, an
OpenAPI document and an MCP server for AI agents. A project starts with strict checks, so the code an AI agent writes is
held to the same rules as yours.

Orbel stands on [Axum](https://docs.rs/axum) and [tower](https://docs.rs/tower): a handler is a handler of Axum, and a
middleware is a layer of tower, so what you know of them serves here too.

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

Once the command is installed, create a Rust project, add its first domain, create its table and start it:

```bash
orbel new my-api --lang=rust
cd my-api
orbel make resource Product name:string price:number
orbel migrate
orbel serve
```

You need [rustup](https://rustup.rs), which installs the Rust version of the project by itself, a C compiler such as
`gcc` or `clang`, which builds SQLite, and Git. The first command compiles the crates of the project, so it takes longer
than the next ones. The database is a SQLite file of the project. When it is done, your API answers on
`http://localhost:8000`. Try the endpoint that you just added:

```bash
curl -X POST http://localhost:8000/v1/products \
  -H 'Content-Type: application/json' \
  -d '{"name": "Lamp", "price": 49.9}'
```

```json
{"data": {"id": 1, "name": "Lamp", "price": 49.9}}
```

A new project is empty: `src/` holds the start of the API and none of your domains yet, and only `GET /health`,
`GET /ready` and the page `/docs`, in debug, answer before you add one. The
[examples](https://github.com/orbelhq/rust/tree/1.x/examples) of the skeleton show two finished domains.

### Without the `orbel` command

You may also clone the skeleton and run its own command with `cargo orbel`:

```bash
git clone --depth 1 https://github.com/orbelhq/rust my-api
cd my-api
rm -rf .git examples
cp .env.example .env
cargo orbel serve
```

`cargo orbel` takes the same arguments as `orbel` everywhere in this guide.

### Running with Docker

To run the API in a container instead, use the `up` command. It builds the image, applies the migrations and starts the
API:

```bash
orbel up
```

## Checking your work

Every project comes with one command that tells you whether a change is done:

```bash
orbel check
```

It runs rustfmt, the strict rules of Orbel, Clippy, the documentation, the tests with their coverage, and `cargo audit`,
which looks for the known security flaws of your crates. The tests must run every line of your code. Two of these tools
are installed once on your machine:

```bash
cargo install --locked cargo-llvm-cov --version 0.9.4
cargo install --locked cargo-audit --version 0.23.0
```

A change is done when the command passes, and the continuous integration of every new project runs the same checks.

The command also holds the code to the limits of Orbel, and to the [role](./structure#the-role-of-each-file) of each
file of a domain. It refuses anything that turns a check off, such as an `#[allow]` attribute or a skipped test: fix the
code instead.

| Measure | Limit |
| --- | --- |
| Paths through a function (cyclomatic complexity) | 5 |
| Statements in a function | 12 |
| Lines of a function | 20 |
| Nesting of blocks | 2 |
| Parameters of a function, beside `self` and the extractors of a handler | 3 |
| Lines of a file, characters of a line | 300, 120 |

The code may not panic either: `unwrap`, `expect`, `panic!` and an index out of bounds are refused, in the tests too.

## Before going online

The routes that `orbel make resource` writes are open to anyone. Before you put the API on a server:

- Protect the routes that change data with a [session](./sessions).
- Set `APP_ENV=production` and list the names of the API in [`APP_HOSTS`](./http#host-and-production).
- Build the [image](./docker#building-the-image) or the [binary](./docker#running-without-docker).
- Behind a proxy, set [`TRUSTED_PROXIES`](./rate-limiting#behind-a-proxy): without it, all clients share one rate limit.

## Next steps

Now that your project runs, you may want to learn how it is configured and laid out:

- [Configuration](./configuration)
- [Directory structure](./structure)
- [Your first endpoint](./first-endpoint)
