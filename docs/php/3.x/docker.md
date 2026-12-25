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

The image holds what the API runs, without a compiler or Composer. The `Dockerfile` belongs to your project: add to it the PHP extensions and the files that your API needs.

## Going to production

In the image, Caddy stands between the clients and the workers. It reads each request before a worker takes it, and keeps
each answer for a client that reads it slowly, so a slow client never holds a worker. These variables of the environment
of the container set its limits:

| Key | What it sets | Default |
| --- | --- | --- |
| `FRANKENPHP_WORKERS` | How many requests the API runs at once | `2` |
| `REQUEST_BODY_MAX` | The largest body, `413` beyond. An API that takes files raises it, up to `post_max_size` of PHP | `1MiB` |
| `RESPONSE_BUFFER_MAX` | The largest answer that Caddy keeps. A larger one holds its worker until the client has read the rest | `1MiB` |
| `REQUEST_WAIT_MAX` | How long a request waits for a worker, `503` beyond | `5s` |
| `REQUEST_BODY_TIMEOUT` | How long a client has to send its body | `30s` |
| `RESPONSE_TIMEOUT` | How long a client has to read its answer: raise it to send large files | `60s` |

A client sends the length of its body, in `Content-Length`: a body without it answers `411`.

### Reserving workers for the replica

A replica of [`DATABASE_READ_URL`](./database#reading-a-replica) may stop to answer without being down. Give the routes
that read it workers of their own, and the others never wait for it:

```dotenv
REPLICA_POOL=reserved
REPLICA_PATHS=/v1/reports* /v1/statistics*
```

| Key | What it sets | Default |
| --- | --- | --- |
| `REPLICA_POOL` | `reserved` gives these routes their own workers | `shared` |
| `REPLICA_PATHS` | The paths of every route that reads the replica, with a space between them | |
| `REPLICA_WORKERS` | How many workers they have, at least 1, beside those of `FRANKENPHP_WORKERS` | `2` |

End each path with `*`, so that it holds what follows too, such as `/v1/reports/5`.

### Before you go online

- **Memory**: count some 3 MiB for each body of 1 MiB that clients send at once. A container of 512 MB holds 150 of them, and
  stops at 300. Give the container a limit of memory that fits, and let it restart.
- **Connections**: Caddy does not limit them. Put a load balancer in front, which limits those of each address, and name it
  in [`TRUSTED_PROXIES`](./rate-limiting#behind-a-proxy).
- **Large lists**: [paginate](./responses#pagination) them, so that no answer is larger than `RESPONSE_BUFFER_MAX`.
- **A frozen PostgreSQL**: a server that neither stops nor answers holds the workers that wait for it. Put PgBouncer in
  between, with a `query_timeout` just above [`DATABASE_TIMEOUT`](./database#limiting-the-time-of-a-statement), or probe
  `GET /health` and restart the container when it fails.
- **Storage**: `/app/storage` is a volume. It holds the database of SQLite, the cache and the files of the clients.
- **Several servers**: share the [sessions](./sessions#several-servers) and the
  [limits](./rate-limiting#several-servers) through the database.
