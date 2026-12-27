# Command line

## Introduction

`orbel` is the command line of Orbel. You install it once on your machine: outside a project it creates new
projects, and inside a project it runs the commands of that project. Without it, `./orbel` takes the same
arguments inside a project. To see every command available, use `list`:

```bash
orbel list
```

Every command of a project builds it first, so it always runs your last code. A command also accepts the `--json` option,
anywhere among its arguments. It then prints a single JSON document, which tools and AI agents read without parsing text:

```bash
orbel routes --json
```

A command exits with `0` when it succeeds, `1` when it fails and `2` when it is not written well.

## Available commands

### Running the project

| Command | What it does |
| --- | --- |
| `orbel new my-api --lang=kotlin` | Create a project |
| `orbel serve` | Serve the API on `http://127.0.0.1:8000` (`HOST`, `PORT`) |
| `orbel about` | Versions, environment, debug, database and number of routes |
| `orbel check` | Style, design, layers and tests: the work is done when it passes |
| `orbel self-update` | Update the `orbel` command itself |

### Routes

| Command | What it does |
| --- | --- |
| `orbel routes` | List the routes |
| `orbel openapi` | Print the OpenAPI document, or write it to a file: `orbel openapi openapi.json` |

### Database and cache

| Command | What it does |
| --- | --- |
| `orbel migrate` | Apply the new migrations |
| `orbel migrate status` | List the migrations, applied or pending |
| `orbel db seed` | Add the rows of the seeds that `bootstrap/Routes.kt` names |
| `orbel cache clear` | Empty the cache, with the sessions unless they have [another store](./sessions#several-servers) |
| `orbel cache prune` | Delete the expired entries of the cache and the expired idempotency keys, see [Cache](./cache#deleting-the-expired-entries) |

### Generating code

| Command | What it does |
| --- | --- |
| `orbel make resource Product name:string price:number` | Create a domain, its table, its tests and its place in `bootstrap/Routes.kt`, see [Your first endpoint](./first-endpoint) |
| `orbel make domain Order customer:string --layered` | Create a domain [in layers](./layers), with its table and its tests |
| `orbel make migration add_stock_to_products` | Create the next SQL file of `database/migrations` |
| `orbel make migration idempotency` | Create the table of the [idempotent routes](./idempotency) |
| `orbel package com.acme.shop` | Rename the [package](./structure#packages) of the project |

A field is a `string`, an `email`, a `url`, a `uuid`, a `datetime`, an `integer`, a `number` or a `boolean`. The code of a
new domain passes `orbel check` without a change.

## Checking your work

`orbel check` runs four checks. The Gradle plugin of Orbel holds their rules, so a project does not have to configure
them. They run at the same time, so one run often shows several mistakes. A check that fails may still keep another one from
starting: run the command again until it passes. Gradle also runs each one alone:

| Command | What it runs |
| --- | --- |
| `./gradlew ktlintCheck` | The official style of Kotlin. `./gradlew ktlintFormat` corrects the files |
| `./gradlew detektCheck` | The complexity, the nesting and the parameters of the functions |
| `./gradlew rulesCheck` | The rules of Orbel: sizes, the role of each file, layers, cycles, a check turned off |
| `./gradlew test` | The [tests](./testing) |

To run the tests of one class, name it:

```bash
./gradlew test --tests '*ProductTest'
```
