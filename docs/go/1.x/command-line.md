# Command line

`orbel` runs the commands of the project you are in. Without the global command, `go run ./cmd/orbel` takes the
same arguments. Every command takes `-json` for machines.

| Command | Does |
| --- | --- |
| `orbel check` | Style, vet, lint, strict rules and tests: the work is done when it passes |
| `orbel serve` | Serves the API on `http://127.0.0.1:8000` |
| `orbel routes` | Lists the routes by version, with their rules and handler |
| `orbel openapi -output=openapi.json` | Writes the OpenAPI 3.1 document |
| `orbel make resource Product name:string` | Creates a domain. See [Resources](./resources) |
| `orbel make api openapi.json` | Creates the domains of an OpenAPI document |
| `orbel make migration create_posts` | Creates the next migration |
| `orbel migrate` | Applies the migrations not applied yet |
| `orbel migrate status` | Lists the migrations, with when each was applied |
| `orbel db seed` | Fills the tables with the seeds |
| `orbel version new` | Starts the next API version |
| `orbel version deprecate -sunset=2027-07-01 1` | Deprecates a version |
| `orbel cache clear` | Empties the cache |
| `orbel ai install` | Copies the skills for coding agents |
| `orbel mcp` | Starts the development MCP server |
| `orbel up`, `orbel logs`, `orbel down` | Start, follow and stop with Docker |
| `orbel about` | Shows the versions and settings |
| `orbel list` | Lists the commands |

Flags come before the arguments: `orbel version deprecate -sunset=2027-07-01 1`. A command exits with `0` when it
succeeds, `1` when it fails and `2` on a wrong usage.

## orbel check

```text
✓ style
✓ vet
✓ lint
✓ strict
✓ tests
```

It runs `gofmt -l .`, `go vet ./...`, `golangci-lint run`, the strict rules that no linter has, and
`go test -race ./...`. It needs golangci-lint v2.16 installed.
