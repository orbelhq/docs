# Upgrade guide

## Introduction

This page says what to change in your project when you move it to a newer version, the newest first. A version that is
not listed needs nothing but the update of its package. To know what a patch, a minor or a major version may change, see
[Releases](./releases#versioning-scheme).

## Updating a project

Within 1.x, an update never breaks code that compiles. Work on a branch, then update the package:

```bash
npm install @orbel/framework@latest
```

Read the sections of this page between your version and the new one, then run the checks of your project:

```bash
orbel check
```

The files of the skeleton, such as `Dockerfile`, `compose.yaml` and `AGENTS.md`, belong to your project, so npm does not
touch them. Compare them with those of a new project when you want what changed there.

Go through several versions at once if you like: do the sections in order, the oldest first. Every change of every
release, new features included, is in the [changelog](https://github.com/orbelhq/node-framework/blob/1.x/CHANGELOG.md).

## From 1.9 to 1.10

This concerns a project with [background jobs](./jobs) only. A job whose handler was removed now waits, where it failed
after its last attempt before. An alert on the `failed` jobs no longer sees it: watch `undeclared` or `oldest_late_ms`
of `orbel jobs status --json`, and see how to [remove a job](./jobs#changing-a-job-in-production).

## From 1.7 to 1.8

The API runs as before, but `orbel check` refuses more code. Each error names the line and where its code goes:

| What it finds | What to do |
| --- | --- |
| Kysely, or a driver such as `pg`, in the routes, the controller, `http/` or `bootstrap/` | Move the query to the service, or to `infrastructure/` in layers |
| An ORM out of the storage of a domain | Move it to the service or to a file that it calls, or to `infrastructure/` in layers |
| `app.storage.table(...)`, a query or a transaction in the same files or in a module | Open the table in a service or in an adapter, which receives `app.storage` |
| A file that reads the tables beside the service, used by the routes, a controller or the jobs | Call it from the service |
| A service that gives its table, its storage or an open query | Add the method that its callers need |
| A controller or a module that calls a port or its adapter | Call a use case of `application/` |
| `Storage`, `Table` or `Database` imported in `bootstrap/app.ts` | Remove the import: `app.storage` gives the storage without it |
| A file beside the layers that imports `@orbel/framework/data` or Kysely | Move it to `infrastructure/` |

The files that may read the tables are listed in [the role of each file](./structure#the-role-of-each-file).

## From 1.6 to 1.7

`orbel migrate` fails when another process still applies the migrations after a minute, where it waited without end. Run
it again.

## From 1.5 to 1.6

An API that keeps its [sessions](./sessions#several-servers) or its [limits](./rate-limiting#several-servers) in the
database does not start before the migration of their table is applied. Run `orbel migrate` before you start the new
version.

## From 1.3 to 1.4

- The [log](./logging#what-orbel-logs-for-you) says `outage` for a service that does not answer, and keeps `internal
  error` for a bug. An alert on `internal error` no longer sees a database that is down: watch both.
- The log leaves out the message of a database that may hold a value of a client. It keeps its code, the table, the
  column and the constraint.
- The expired rows of the table `sessions` are now deleted every hour. The first time may last a few minutes, and the
  API goes on meanwhile.
- `GET /ready` answers `503` when a check of `app.checks` takes more than 5 seconds.

## From 1.2 to 1.3

- A query longer than 30 seconds fails, and the request answers `503`. So does a transaction that waits as long between
  two queries. Raise [`DATABASE_TIMEOUT`](./database#slow-queries) if you need more.
- Behind a PgBouncer, name `statement_timeout` and `idle_in_transaction_session_timeout` in its setting
  `ignore_startup_parameters` **before** you upgrade: without them, the API does not start.
- A handler that reads `request` itself, such as the one of a webhook, answers `413` beyond 128 KiB. Give its route
  `.maxBody(...)`.
- `orbel migrate` fails after 5 seconds behind a request that holds a table: run it again.
- With SQLite, a project that bundles its code into one file keeps `@orbel/framework` out of the bundle.

## From 1.1 to 1.2

Nothing to change. A new domain has the name of its model in each file, `src/users/user.service.ts`, and a file named
`src/users/service.ts` keeps its rules. To give a domain the new names, rename its files, then the imports that name
them:

```bash
git mv src/users/service.ts src/users/user.service.ts
npx orbel check types   # lists the imports that are left
```

## From 1.0 to 1.1

Nothing to change: `npm run check` still works. `orbel check` now holds its own steps, so that a project may remove its
copy of them:

1. Delete `scripts/guard.sh` and `tests/settings.test.ts`.
2. In `package.json`, write `"check": "orbel check"` and `"test": "orbel check test"`, and remove the scripts `format`,
   `types`, `lint`, `guard` and `audit`.
3. In `.githooks/pre-commit`, write `exec npx orbel check format types lint guard`, and in `.githooks/pre-push`,
   `exec npm run check`.

A step of your own stays in `check`, as `"check": "orbel check && node --run licenses"`.

## From 0.x to 1.0

The 0.x versions were previews. From `0.1.0-alpha.9`, there is nothing to change in the code: update the package.

For an older one, the [notes of each version](https://github.com/orbelhq/node-framework/blob/1.x/UPGRADE.md) list the
changes. Before `0.1.0-alpha.4`, it is shorter to create a new project, see [Installation](./installation), and to move
your domains into it one by one: `orbel make resource` writes a domain to compare with, and `orbel check` names what is
left behind.
