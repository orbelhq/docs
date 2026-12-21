# Command line

## Introduction

`orbel` is the command line of Orbel. Inside a project, it runs the commands of that project. Without the global
command, `go run ./cmd/orbel` takes the same arguments. To see every command available, use `list`:

```bash
orbel list
```

Every command accepts the `-json` flag, and then prints JSON for tools and AI agents. Flags come before the
arguments:

```bash
orbel version deprecate -sunset=2027-07-01 1
```

A command exits with `0` when it succeeds, `1` when it fails and `2` on a wrong usage.

## Available commands

### Running the project

| Command | What it does |
| --- | --- |
| `orbel serve` | Serves the API on `http://127.0.0.1:8000` |
| `orbel up`, `orbel logs`, `orbel down` | Start, follow and stop the API with Docker |
| `orbel about` | Shows the versions and settings |
| `orbel check` | Style, vet, lint, strict rules and tests: the work is done when it passes |

### Routes and versions

| Command | What it does |
| --- | --- |
| `orbel routes` | Lists the routes by version, with their rules and handler |
| `orbel openapi -output=openapi.json` | Writes the OpenAPI 3.1 document |
| `orbel version new` | Starts the next API version |
| `orbel version deprecate -sunset=2027-07-01 1` | Deprecates a version |

### Database and cache

| Command | What it does |
| --- | --- |
| `orbel make migration create_posts` | Creates the next migration |
| `orbel migrate` | Applies the migrations not applied yet |
| `orbel migrate status` | Lists the migrations, with when each was applied |
| `orbel db seed` | Fills the tables with the seeds |
| `orbel cache clear` | Empties the cache |

### Generating code

| Command | What it does |
| --- | --- |
| `orbel make resource Product name:string` | Creates a domain, see [Resources](./resources) |
| `orbel make api openapi.json` | Creates the domains of an OpenAPI document |

### AI agents

| Command | What it does |
| --- | --- |
| `orbel ai install` | Copies the skills for coding agents |
| `orbel mcp` | Starts the development MCP server |

## Checking your work

The `check` command is the verdict on a change. It runs `gofmt -l .`, `go vet ./...`, `golangci-lint run`, the
strict rules that no linter has, and `go test -race ./...`:

```bash
orbel check
```

```text
✓ style
✓ vet
✓ lint
✓ strict
✓ tests
```

> [!NOTE]
> `orbel check` needs golangci-lint v2.16 installed.
