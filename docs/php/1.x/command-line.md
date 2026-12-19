# Command line

Run every command with `orbel`, the global command: inside a project, it runs the project's own commands. Each one accepts
`--json` and then prints a single JSON document for tools and AI agents.

| Command | What it does |
| --- | --- |
| `orbel new my-api` | Create a project (global command) |
| `orbel up` | Start the API with Docker |
| `orbel down`, `orbel logs` | Stop the services, show their logs (`orbel logs -f api`) |
| `orbel about` | Versions, environment, debug, database driver and number of routes |
| `orbel serve` | Start the PHP built-in server, without Docker |
| `orbel check` | Code style, PHPStan at max level and tests: the work is done when it passes |
| `orbel routes` | List the routes |
| `orbel openapi` | Print the OpenAPI document, or write it with `--output=file` |
| `orbel version:new` | Start the next API version from the last one |
| `orbel version:deprecate 1 --sunset=2027-07-01` | Deprecate a version |
| `orbel migrate` | Apply the SQL migrations |
| `orbel migrate:status` | List the migrations, applied or pending |
| `orbel make:migration create_orders` | Create the next numbered SQL file |
| `orbel db:seed` | Fill the tables with the fake rows of `database/seeds` |
| `orbel cache:clear` | Empty the cache |
| `orbel mcp` | Start the development MCP server |
| `orbel ai:install` | Copy the skills to the folders that AI agents read |
| `orbel make:resource Product name:string price:int` | Create a domain: model, repository, resource, controller |
| `orbel make:resource Product --eject` | Turn `$router->resource('products')` into code |
| `orbel make:api openapi.json` | Create the domains and routes of an OpenAPI document ([design first](./openapi#design-first)) |
| `orbel make:controller Order` | Create `src/Orders/OrderController.php` |
| `orbel make:middleware RequireAdmin` | Create `src/Http/RequireAdmin.php` |
| `orbel make:command SendReport` | Create `src/Console/SendReportCommand.php` |
| `orbel make:test Order` | Create `tests/Feature/OrdersTest.php` |
| `orbel capsule:install` | Configure Docker (see [Docker](./docker)) |
| `orbel self-update` | Update the global command |

Every generated file passes `orbel check` without a change.

## Your own commands

```bash
orbel make:command SendReport
```

Then list the class in your `composer.json`:

```json
{
    "extra": {
        "orbel": {
            "commands": ["App\\Console\\SendReportCommand"]
        }
    }
}
```

`orbel send-report` now runs it, and `orbel list` shows it. Packages declare their commands the
same way.
