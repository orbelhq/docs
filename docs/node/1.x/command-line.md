# Command line

## Introduction

`orbel` is the command line of Orbel. You install it once on your machine: outside a project it creates new
projects, and inside a project it runs the commands of that project. Without it, `npx orbel` takes the same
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
| `orbel new my-api --lang=node` | Create a project |
| `orbel serve` | Serve the API on `http://127.0.0.1:8000` (`HOST`, `PORT`) |
| `npm run dev` | Apply the new migrations, serve the API, and start it again after each change |
| `npm run build` | Write the JavaScript of the API in `dist/`, see [Docker](./docker#running-without-docker) |
| `orbel up` | Build and start the API with Docker, in the background |
| `orbel down`, `orbel logs` | Stop the services, follow their logs |
| `orbel about` | Versions, environment, debug, database and number of routes |
| `orbel check` | Format, types, lint, guard, tests and audit: the work is done when it passes |
| `orbel self-update` | Update the `orbel` command itself |

### Routes and versions

| Command | What it does |
| --- | --- |
| `orbel routes` | List the routes |
| `orbel openapi` | Print the OpenAPI document, or write it with `--output=file` |
| `orbel version new` | Start the next API version with the domains of the last one, in `bootstrap/routes.ts` |
| `orbel version deprecate --sunset=2027-07-01 1` | Announce the end of a version |

### Database and cache

| Command | What it does |
| --- | --- |
| `orbel migrate` | Apply the new migrations |
| `orbel migrate status` | List the migrations, applied or pending |
| `orbel db seed` | Run the seeds of `database/seeds`, in the order of their numbers, see [Seeding](./database#seeding) |
| `orbel db reset` | Erase the whole database, then apply the migrations again, on a development machine only |
| `orbel cache clear` | Empty the cache, with the sessions unless they have [another store](./sessions#several-servers) |
| `orbel cache prune` | Delete the expired entries of the cache and the expired idempotency keys, see [Cache](./cache#deleting-the-expired-entries) |

### Background jobs

| Command | What it does |
| --- | --- |
| `orbel jobs work` | Run the [background jobs](./jobs), beside the API |
| `orbel jobs status` | Count the jobs, and list the workers, the regular jobs and the errors |
| `orbel jobs retry <id>` | Run a failed job again |
| `orbel jobs delete <id>` | Delete a failed job |

### Generating code

| Command | What it does |
| --- | --- |
| `orbel make resource Product name:string price:number` | Create a domain, its table, its tests and its place in `bootstrap/routes.ts`, see [Your first endpoint](./first-endpoint) |
| `orbel make api openapi.json` | Create the domains of an OpenAPI document, see [Design first](./openapi#design-first) |
| `orbel make migration add_stock_to_products` | Create the next SQL file of `database/migrations` |
| `orbel make migration idempotency` | Create the table of the [idempotent routes](./idempotency) |
| `orbel make migration jobs` | Create the migration of the [background jobs](./jobs) |
| `orbel make seed orders` | Create the next file of `database/seeds` |

The code of a new domain passes `orbel check` without a change.

### AI agents

| Command | What it does |
| --- | --- |
| `orbel mcp` | Start the development MCP server |
| `orbel ai install` | Copy the skills to the folders that AI agents read |

## Checking your work

`orbel check` runs six steps in this order. The framework holds them, so a project cannot loosen them. A step that fails does not
stop the next ones: one run shows all there is to fix.

| Step | What it runs |
| --- | --- |
| `format` | Prettier. `npx prettier --write .` corrects the files |
| `types` | The TypeScript compiler, with every strict option |
| `lint` | ESLint, with the limits of Orbel and the [role of each file](./structure#the-role-of-each-file) |
| `guard` | The rules on files that a linter does not see, such as a check turned off |
| `test` | The [tests](./testing), which must run every line and every function |
| `audit` | `npm audit`, for the known security flaws of your packages |

Name the steps to run only these, such as `npx orbel check lint` or `npx orbel check format types`. `npm test` runs the step
`test`.

## Writing commands

A command of your own is a TypeScript file of `src/`. It loads the configuration, builds the application, then calls the
service of a domain. This one, `src/deactivate.ts`, deactivates a user:

```ts
import { type App, loadConfig } from '@orbel/framework';

import { api } from '../bootstrap/routes.ts';
import { UserService } from './users/user.service.ts';

/** Deactivates a user, then closes the database. */
export async function deactivate(app: App, id: number): Promise<void> {
  try {
    await new UserService(app.storage).deactivate(id);
  } finally {
    await app.close();
  }
}

if (import.meta.main) {
  await deactivate(api(loadConfig()), Number(process.argv[2]));
}
```

Run it with the settings of `.env`:

```bash
node --env-file-if-exists=.env src/deactivate.ts 3
```

The condition `import.meta.main` holds when the file is the program that runs, so a [test](./testing) can import
`deactivate` without running the command. `orbel check` refuses a file that nothing imports: write that test.
