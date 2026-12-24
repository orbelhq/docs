# Command line

## Introduction

`orbel` is the command line of Orbel. You install it once on your machine: outside a project it creates new
projects, and inside a project it runs the commands of that project. To see every command available, use `list`:

```bash
orbel list
```

Every command that prints a result accepts the `--json` option. It then prints a single JSON document, which tools and AI agents
read without parsing text:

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
| `orbel serve` | Start the PHP built-in server, without Docker (`--host=127.0.0.1 --port=8000`) |
| `orbel about` | Versions, environment, debug, database and number of routes |
| `orbel check` | No check turned off, code style, PHPStan at max level and tests: the work is done when it passes |
| `orbel capsule install` | Add PostgreSQL or MySQL to Docker, once [Capsule](./docker#adding-a-database-server) is installed |
| `orbel self-update` | Update the `orbel` command itself |

### Routes and versions

| Command | What it does |
| --- | --- |
| `orbel routes` | List the routes |
| `orbel openapi` | Print the OpenAPI document, or write it with `--output=file` |
| `orbel version new` | Start the next API version with the domains of the last one, in `bootstrap/routes.php` |
| `orbel version deprecate 1 --sunset=2027-07-01` | Announce the end of a version |

### Database and cache

| Command | What it does |
| --- | --- |
| `orbel migrate` | Apply the new migrations |
| `orbel migrate status` | List the migrations, applied or pending |
| `orbel db seed` | Run the seeds of `database/seeds`, in the order of their numbers, see [Seeding](./database#seeding) |
| `orbel db reset` | Erase the whole database, then apply the migrations again, on a development machine only |
| `orbel cache clear` | Empty the cache, the sessions included |
| `orbel cache prune` | Delete the expired entries, from cron under PHP-FPM, see [Cache](./cache#deleting-the-expired-entries) |

### Generating code

| Command | What it does |
| --- | --- |
| `orbel make resource Product name:string price:number` | Create a domain, its table, its test and its place in `bootstrap/routes.php`, see [Your first endpoint](./first-endpoint) |
| `orbel make api openapi.json` | Create the domains of an OpenAPI document, see [Design first](./openapi#design-first) |
| `orbel make migration create_orders` | Create the next SQL file of `database/migrations` |
| `orbel make migration idempotency` | Create the table of the [idempotent routes](./idempotency#creating-the-table) |
| `orbel make seed orders` | Create the next file of `database/seeds` |

The code of a new domain passes `orbel check` without a change.

### AI agents

| Command | What it does |
| --- | --- |
| `orbel mcp` | Start the development MCP server |
| `orbel ai install` | Copy the skills to the folders that AI agents read |

## Writing commands

You may add your own commands to a project. A command implements `Orbel\Console\Command`: a name, a description, and a
`run` that returns `0` when it succeeds. It is built with the path of the project, from which it opens the application
and takes a service. It starts a use case and belongs to no domain, so write it in `bootstrap/Console`:

```php
namespace Bootstrap\Console;

use App\Users\UserService;
use Orbel\Console\Arguments;
use Orbel\Console\Command;
use Orbel\Console\Output;
use Orbel\Foundation\Application;
use Override;

final readonly class DeactivateUserCommand implements Command
{
    public function __construct(private string $basePath) {}

    #[Override]
    public function name(): string
    {
        return 'users deactivate';
    }

    #[Override]
    public function description(): string
    {
        return 'Deactivate a user: orbel users deactivate 3';
    }

    #[Override]
    public function run(Arguments $arguments, Output $output): int
    {
        $service = Application::open($this->basePath)->container->make(UserService::class);
        $user = $service->deactivate((int) $arguments->first());
        $output->result($arguments, ['id' => $user->id], sprintf('User %d is deactivated.', $user->id));

        return 0;
    }
}
```

`result` prints the text, or the array as JSON with `--json`. List the class in the `composer.json` file of the project,
under `extra.orbel.commands`:

```json
{
    "extra": {
        "orbel": {
            "commands": ["Bootstrap\\Console\\DeactivateUserCommand"]
        }
    }
}
```

`orbel users deactivate 3` now runs your command, and `orbel list` shows it. An error of a business rule prints its
message and exits with `1`, and a line that is not written well exits with `2`. Packages declare their commands the same way.
