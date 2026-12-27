# Docker

## Introduction

Every new project holds a `Dockerfile` and a `compose.yaml`, so you can run the API in a container the way it will run
on a server. Your machine only needs Docker: the image is built with a JDK of its own.

## Running the container

A new project starts with the API on SQLite. Three commands start, follow and stop it:

```bash
docker compose up --build --detach   # builds the image, applies the migrations and starts the API
docker compose logs --follow api     # follows the logs
docker compose down                  # stops the services
```

The API answers on `http://localhost:8000`. The port is published on your own machine only, and `PORT`, in `.env`,
changes it. `storage/` is a volume, so the database and the cache survive `docker compose down`. The image holds a copy
of the code: build it again after a change.

## Adding a database server

The project does not come with PostgreSQL or MySQL. [Database](./database#using-postgresql-or-mysql) says what the code
needs. Then add the server to `compose.yaml`, with a password of your own in `.env`:

::: code-group

```yaml [PostgreSQL]
services:
  postgres:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${DATABASE_PASSWORD:?set it in .env}
      POSTGRES_DB: app
    volumes:
      - database:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD", "pg_isready", "--username", "app"]
      interval: 2s
      retries: 15

volumes:
  database:
```

```yaml [MySQL]
services:
  mysql:
    image: mysql:8.4
    environment:
      MYSQL_USER: app
      MYSQL_PASSWORD: ${DATABASE_PASSWORD:?set it in .env}
      MYSQL_DATABASE: app
      MYSQL_RANDOM_ROOT_PASSWORD: "yes"
    volumes:
      - database:/var/lib/mysql
    healthcheck:
      test: ["CMD-SHELL", "mysqladmin ping --host 127.0.0.1 --user app --password=$$MYSQL_PASSWORD"]
      interval: 2s
      retries: 30

volumes:
  database:
```

:::

The service `migrate` waits for the server, whose name it gives:

```yaml
  migrate:
    <<: *api
    command: ['orbel', 'migrate']
    depends_on:
      postgres: # or mysql
        condition: service_healthy
```

From the containers, the host of the database is the name of its service:

```ini
DATABASE_PASSWORD=<password>
DATABASE_URL=postgres://app:<password>@postgres:5432/app
```

For MySQL, the address is `mysql://app:<password>@mysql:3306/app`.

## Building the image

The `Dockerfile` builds the project with a JDK, then keeps the program alone on a JRE. The API runs as a user without
rights, and a health check calls `GET /health`:

```bash
docker build -t my-api .
```

The image sets `APP_ENV=production` and listens on every network of the container, on the port `8000`. It holds the
migrations: apply them with its command `orbel`, before you start the new version of the API:

```bash
docker run --rm --env-file server.env -v my-api:/app/storage my-api orbel migrate
docker run --env-file server.env -v my-api:/app/storage -p 127.0.0.1:8000:8000 my-api
```

Java takes a quarter of the memory of a container by itself. The image sets `JAVA_OPTS=-XX:MaxRAMPercentage=50`, which
gives it half.

The volume keeps `storage/`: the SQLite database, and the cache, which holds the sessions. Without it, they are lost with
the container. The port is open to the machine only, for the proxy that provides TLS. Behind it, set
[`TRUSTED_PROXIES`](./rate-limiting#behind-a-proxy), or all clients share one rate limit, and list the names of the API
in [`APP_HOSTS`](./http#host-and-production).

Point the probes of your orchestrator to [`GET /health` and `GET /ready`](./responses#health), and let it wait a little
longer than `SHUTDOWN_TIMEOUT` before it kills a container.

## Running without Docker

A server needs a Java 21 runtime only. Build the program on your machine or in the continuous integration:

```bash
./gradlew installDist
```

Ship `build/install/orbel/` with `database/migrations/`. Then apply the migrations and start the API, from the folder
that holds `database/`, with its `.env` or with its settings in the environment:

```bash
build/install/orbel/bin/orbel migrate
build/install/orbel/bin/orbel serve
```

On an interrupt or a `SIGTERM`, it finishes the requests in flight, then stops.
