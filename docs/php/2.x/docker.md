# Docker with Capsule

## Introduction

Capsule (`orbel/capsule`) is the Docker environment of Orbel, and every new project installs it. With Capsule,
the API, the web server and the database all run in containers. Your machine only needs Docker, and PHP to run the
`orbel` commands.

## Installing the services

The `capsule:install` command chooses the PHP version and the services of the project:

```bash
orbel capsule:install --php=8.4 --with=postgres,redis
orbel up
```

It writes `compose.yaml`, with FrankenPHP in worker mode and your code mounted and reloaded on every change, and
it adds the matching keys to `.env`. You may run it again at any time to change the services.

| Option | Values | Default |
| --- | --- | --- |
| `--php` | `8.4`, `8.5` | `8.4` |
| `--with` | `postgres`, `mysql`, `redis` | none |

From the API, each service answers on its own host:

| Service | Image | Host and port from the API |
| --- | --- | --- |
| PostgreSQL | `postgres:17-alpine` | `postgres:5432` |
| MySQL | `mysql:8.4` | `mysql:3306` |
| Redis | `redis:7-alpine` | `redis:6379`, for your own code: Orbel itself keeps its cache in files |

## Running the containers

Three commands start, follow and stop the project:

```bash
orbel up            # starts the services
orbel logs -f api   # follows the logs of the API
orbel down          # stops the services
```

The `api` service has a health check on [`GET /health`](./responses#health), so `docker compose ps` shows when the
API answers. The data is kept in Docker volumes, so it survives `orbel down`.

## Changing the PHP version

To change the PHP version later, set `PHP_VERSION` in `.env`, then rebuild the image:

```bash
docker compose build api
```
