# Docker

## Introduction

Every new project holds the Docker environment of the API: a `Dockerfile` for development and for a server, and a
`compose.yaml` that starts it. Your machine only needs Docker, and PHP to run the `orbel` commands. Capsule
(`orbel/capsule`) is a package that you add when the project needs PostgreSQL or MySQL.

## Running the containers

A new project starts with the API on SQLite. Three commands start, follow and stop it:

```bash
orbel up -d         # starts the services in the background
orbel logs -f api   # follows the logs of the API
orbel down          # stops the services
```

FrankenPHP serves the API in worker mode, with your code mounted and reloaded on every change. The `api` service has a
health check on [`GET /health`](./responses#health), so `docker compose ps` shows when the API answers.

## Adding a database server

Install Capsule in the project, then choose the database:

```bash
composer require --dev orbel/capsule
orbel capsule install --with=postgres
orbel up -d
```

`capsule install` writes `compose.yaml` again, with the server beside the API, and adds the matching keys to `.env`: the
`DATABASE_URL` of the new database and a random password. You may run it at any time to change the database.

| Option | Values | Default |
| --- | --- | --- |
| `--php` | `8.4`, `8.5` | `8.4` |
| `--with` | `postgres` or `mysql` | none |

From the API, each server answers on its own host:

| Database | Image | Host and port from the API |
| --- | --- | --- |
| PostgreSQL | `postgres:17-alpine` | `postgres:5432` |
| MySQL | `mysql:8.4` | `mysql:3306` |

The data is kept in Docker volumes, so it survives `orbel down`. For another service, such as a mail server, add it to
`compose.yaml` yourself: `capsule install` replaces the file when you run it again.

### Creating the tables

The host `postgres` or `mysql` is known inside the containers only. Every command that reads the database runs there, such
as the [migrations](./database#migrations) or the [tests](./testing#the-database-of-the-tests):

```bash
docker compose exec api php orbel migrate
docker compose exec api php orbel check
```

> [!NOTE]
> The migrations are written in the SQL of your database. If you wrote some for SQLite, give their `id` the type of the
> new database before you apply them, as [Database](./database#writing-migrations) shows.

## Changing the PHP version

To change the PHP version later, set `PHP_VERSION` in `.env`, then rebuild the image:

```bash
docker compose build api
orbel up -d
```

## Building the production image

The same `Dockerfile` has a `prod` target, without the development tools, with an optimised autoloader and a user who is
not root. It needs no Capsule:

```bash
docker build --target prod --build-arg PHP_VERSION=8.4 -t my-api .
```

The `Dockerfile` belongs to your project: add to it the PHP extensions and the files that your API needs.
