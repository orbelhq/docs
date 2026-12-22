# Command line

## Introduction

`orbel` is the command line of Orbel. You install it once on your machine: outside a project it creates new
projects, and inside a project it runs the commands of that project. To see every command available, use `list`:

```bash
orbel list
```

Every command accepts the `--json` option. It then prints a single JSON document, which tools and AI agents read
without parsing text:

```bash
orbel routes --json
```

## Available commands

### Running the project

| Command | What it does |
| --- | --- |
| `orbel new my-api` | Create a project |
| `orbel up` | Start the API with Docker |
| `orbel down`, `orbel logs` | Stop the services, show their logs (`orbel logs -f api`) |
| `orbel serve` | Start the PHP built-in server, without Docker |
| `orbel about` | Versions, environment, debug, database driver and number of routes |
| `orbel check` | No check turned off, code style, PHPStan at max level and tests: the work is done when it passes |
| `orbel capsule:install` | Configure Docker, see [Docker](./docker) |
| `orbel self-update` | Update the `orbel` command itself |

### Routes and versions

| Command | What it does |
| --- | --- |
| `orbel routes` | List the routes |
| `orbel openapi` | Print the OpenAPI document, or write it with `--output=file` |
| `orbel version:new` | Start the next API version with the domains of the last one, in `routes/api.php` |
| `orbel version:deprecate 1 --sunset=2027-07-01` | Deprecate a version |

### Database and cache

| Command | What it does |
| --- | --- |
| `orbel migrate` | Apply the SQL migrations |
| `orbel migrate:status` | List the migrations, applied or pending |
| `orbel make:migration create_orders` | Create the next numbered SQL file |
| `orbel db:seed` | Fill the tables with the rows of `database/seeds` |
| `orbel cache:clear` | Empty the cache |
| `orbel cache:prune` | Delete the expired entries of the cache |

### Generating code

| Command | What it does |
| --- | --- |
| `orbel make:resource Product name:string price:int` | Create a module, a façade and four layers, its routes in `Interface/ProductRoutes.php`, its line in `routes/api.php`, and its test `tests/Feature/ProductsTest.php` |
| `orbel make:resource Product --eject` | Turn `$router->resource('products', ...)` into code, listed in `routes/api.php`; you then delete the function of that line |
| `orbel make:api openapi.json` | Create the domains and routes of an OpenAPI document, see [Design first](./openapi#design-first) |
| `orbel make:controller Order` | Create `src/Orders/Interface/OrderController.php` |
| `orbel make:middleware RequireAdmin` | Create `src/Http/RequireAdmin.php` |
| `orbel make:command SendReport` | Create `src/Console/SendReportCommand.php` |
| `orbel make:test Order` | Create `tests/Feature/OrdersTest.php` |

Every generated file passes `orbel check` without a change.

### AI agents

| Command | What it does |
| --- | --- |
| `orbel mcp` | Start the development MCP server |
| `orbel ai:install` | Copy the skills to the folders that AI agents read |

## Writing commands

You may add your own commands to a project. The `make:command` command creates the class of a new one:

```bash
orbel make:command SendReport
```

Then list the class in the `composer.json` file of the project, under `extra.orbel.commands`:

```json
{
    "extra": {
        "orbel": {
            "commands": ["App\\Console\\SendReportCommand"]
        }
    }
}
```

`orbel send-report` now runs your command, and `orbel list` shows it. Packages declare their commands the same
way.
