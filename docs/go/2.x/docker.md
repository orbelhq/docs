# Docker

## Introduction

Every new project holds a `Dockerfile` and a `compose.yaml`, so you can run the API in a container the way it will run
in production. Your machine only needs Docker, and Go to run the `orbel` commands.

## Running the container

A new project starts with the API on SQLite. Three commands start, follow and stop it:

```bash
orbel up      # builds the image, applies the migrations and starts the API
orbel logs    # follows the logs
orbel down    # stops the services
```

`orbel up` runs in the background, and the API answers on `http://localhost:8000`. The port is published on your own
machine only, and `PORT`, in `.env`, changes it. `storage/` is a volume, so the database, the cache and the uploads
survive `orbel down`. The image holds a compiled program: run `orbel up` again after a change of the code or of `.env`.

### Health of the container

The image checks the API every 10 seconds with `orbel ready`, which asks `GET /ready`. `docker ps` shows the container as
`healthy`, then as `unhealthy` after three failures in a row, such as when its database is down. The image needs no shell
and no `curl` for it.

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
    entrypoint: ["/app/orbel", "migrate"]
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

The `Dockerfile` builds two static programs, `api` and `orbel`, then copies them to a distroless image, which has no
shell and runs as a user who is not root. The two images that it starts from are pinned by their digest, and Dependabot
moves the pins forward:

```bash
docker build -t my-api .
```

The image sets `APP_ENV=production` and listens on every network of the container, on the port `8000`. It holds the
migrations: apply them with its second program, before you start the new version of the API:

```bash
docker run --rm --env-file production.env -v my-api:/app/storage --entrypoint /app/orbel my-api migrate
docker run --env-file production.env -v my-api:/app/storage -p 127.0.0.1:8000:8000 my-api
```

The volume keeps `storage/`: the SQLite database, the uploads, and the cache, which holds the sessions. Without it, they
are lost with the container. The port is open to the machine only, for the proxy that provides TLS.

Point the probes of your orchestrator to [`GET /health` and `GET /ready`](./responses#health), and let it wait a little
longer than `SHUTDOWN_TIMEOUT` before it kills a container.

## Running without Docker

The API is a single program. Build it with the command of the project, and copy both next to `database/migrations`. Then
apply the migrations and start the API, from a folder that holds its `.env` or with its settings in the environment:

```bash
go build -o api ./cmd/api
go build -o orbel ./cmd/orbel
./orbel migrate
./api
```

On an interrupt or a `SIGTERM`, it finishes the requests in flight, then stops.
