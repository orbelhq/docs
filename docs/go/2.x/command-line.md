# Command line

## Introduction

`orbel` is the command line of Orbel. You install it once on your machine: outside a project it creates new
projects, and inside a project it runs the commands of that project. Without it, `go run ./cmd/orbel` takes the same
arguments inside a project. To see every command available, use `list`:

```bash
orbel list
```

Every command accepts the `--json` option, anywhere among its arguments. It then prints a single JSON document, which
tools and AI agents read without parsing text:

```bash
orbel routes --json
```

A command exits with `0` when it succeeds, `1` when it fails and `2` when it is not written well.

## Available commands

### Running the project

| Command | What it does |
| --- | --- |
| `orbel new my-api --lang=go` | Create a project |
| `orbel serve` | Serve the API on `http://127.0.0.1:8000` (`HOST`, `PORT`) |
| `orbel up` | Build and start the API with Docker, in the background |
| `orbel down`, `orbel logs` | Stop the services, follow their logs |
| `orbel ready` | Ask `GET /ready` of the API of this machine, for the [health of a container](./docker#health-of-the-container): `0` when it is ready, `1` otherwise |
| `orbel about` | Versions, environment, debug, database and number of routes |
| `orbel check` | Style, vet, lint, strict rules and tests: the work is done when it passes |
| `orbel self-update` | Update the `orbel` command itself |

### Routes and versions

| Command | What it does |
| --- | --- |
| `orbel routes` | List the routes |
| `orbel openapi` | Print the OpenAPI document, or write it with `--output=file` |
| `orbel version new` | Start the next API version with the domains of the last one, in `bootstrap/routes.go` |
| `orbel version deprecate 1 --sunset=2027-07-01` | Announce the end of a version |

### Database and cache

| Command | What it does |
| --- | --- |
| `orbel migrate` | Apply the new migrations |
| `orbel migrate status` | List the migrations, applied or pending |
| `orbel db seed` | Run the seeds that `bootstrap/app.go` names, see [Seeding](./database#seeding) |
| `orbel db reset` | Erase the whole database, then apply the migrations again, on a development machine only |
| `orbel cache clear` | Empty the cache, with the sessions unless they have [another store](./sessions#several-servers) |
| `orbel cache prune` | Delete the expired entries of the cache, idempotency keys and [counts of requests](./rate-limiting#several-servers), see [Cache](./cache#deleting-the-expired-entries) |

### Generating code

| Command | What it does |
| --- | --- |
| `orbel make resource Product name:string price:number` | Create a domain, its table, its tests and its place in `bootstrap/routes.go`, see [Your first endpoint](./first-endpoint) |
| `orbel make api openapi.json` | Create the domains of an OpenAPI document, see [Design first](./openapi#design-first) |
| `orbel make migration add_stock_to_products` | Create the next SQL file of `database/migrations` |
| `orbel make migration idempotency` | Create the table of the [idempotent routes](./idempotency) |
| `orbel make seed orders` | Create a seed in `database/seeds`, and add it to `bootstrap/app.go` |

The code of a new domain passes `orbel check` without a change.

### AI agents

| Command | What it does |
| --- | --- |
| `orbel mcp` | Start the development MCP server |
| `orbel ai install` | Copy the skills to the folders that AI agents read |

## Checking your work

`orbel check` runs its five steps in order, and shows what each one found:

```text
✓ style
✓ vet
✓ lint
✓ strict
✓ tests
```

`style` is `gofmt`, `vet` is `go vet`, `lint` is `golangci-lint` with the rules of Orbel, `strict` holds the rules that
no linter has, such as the [role of each file](./structure#the-role-of-each-file), and `tests` runs `go test -race`.

> [!NOTE]
> `orbel check` needs [golangci-lint](https://golangci-lint.run/docs/welcome/install/) v2.16 on your machine, and a C
> compiler such as `gcc` or `clang` for the race detector.

## Writing commands

A command of your own is a Go program, in a folder of `cmd/`. It loads the configuration, builds the application, then
calls the service of a domain. This one, `cmd/deactivate/main.go`, deactivates a user:

```go
// Deactivates a user: go run ./cmd/deactivate 3
package main

import (
	"context"
	"errors"
	"log"
	"os"
	"strconv"

	orbel "github.com/orbelhq/go-framework/v2"

	"app/bootstrap"
	"app/internal/users"
)

func main() {
	if err := run(context.Background(), os.Args[1:]); err != nil {
		log.Fatal(err)
	}
}

func run(ctx context.Context, arguments []string) error {
	if len(arguments) != 1 {
		return errors.New("give the id of the user")
	}

	id, err := strconv.Atoi(arguments[0])
	if err != nil {
		return err
	}

	app, err := load()
	if err != nil {
		return err
	}

	_, err = users.NewService(app.Storage()).Deactivate(ctx, id)

	return errors.Join(err, app.Close())
}

func load() (*orbel.App, error) {
	cfg, err := orbel.LoadConfig(".env")
	if err != nil {
		return nil, err
	}

	return orbel.New(cfg, bootstrap.API)
}
```
