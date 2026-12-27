# Docker

## Introduction

Every new project holds a `Dockerfile` and a `compose.yaml`, so you can run the API in a container the way it will run
in production. Your machine only needs Docker, and Node.js to run the `orbel` commands.

## Running the container

A new project starts with the API on SQLite. Three commands start, follow and stop it:

```bash
orbel up      # builds the image, applies the migrations and starts the API
orbel logs    # follows the logs
orbel down    # stops the services
```

`orbel up` runs in the background, and the API answers on `http://localhost:8000`. The port is published on your own
machine only, and `PORT`, in `.env`, changes it. `storage/` is a volume, so the database, the cache and the uploads
survive `orbel down`. The image holds a copy of the code: run `orbel up` again after a change of the code or of `.env`.

A project with [background jobs](./jobs) also starts a worker: write `COMPOSE_PROFILES=jobs` in `.env`.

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
    command: ['node', 'src/orbel.ts', 'migrate']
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

The `Dockerfile` installs the packages that the API needs in production, copies the code, and runs it as a user who is
not root. Node.js runs the TypeScript as it is, so there is nothing to compile. The image that it starts from is pinned
by its digest, and Dependabot moves the pin forward:

```bash
docker build -t my-api .
```

The image sets `APP_ENV=production` and listens on every network of the container, on the port `8000`. It holds the
migrations: apply them with its command `orbel`, before you start the new version of the API:

```bash
docker run --rm --env-file production.env -v my-api:/app/storage my-api node src/orbel.ts migrate
docker run --env-file production.env -v my-api:/app/storage -p 127.0.0.1:8000:8000 my-api
```

The volume keeps `storage/`: the SQLite database, the uploads, and the cache, which holds the sessions. Without it, they
are lost with the container. The port is open to the machine only, for the proxy that provides TLS.

Point the probes of your orchestrator to [`GET /health` and `GET /ready`](./responses#health), and let it wait a little
longer than `SHUTDOWN_TIMEOUT` before it kills a container.

## Running without Docker

A server with Node.js runs the project as it is. Install the packages of production, apply the migrations and start the
API, from the folder of the project, with its `.env` or with its settings in the environment:

```bash
npm ci --omit=dev --ignore-scripts
npx orbel migrate
npm start
```

To run JavaScript instead of TypeScript, `npm run build` writes it in `dist/`. Ship `dist/` with `package.json`,
`node_modules/` and `database/migrations/`:

```bash
npm run build
node --env-file-if-exists=.env dist/src/orbel.js migrate
node --env-file-if-exists=.env dist/src/main.js
```

On an interrupt or a `SIGTERM`, it finishes the requests in flight, then stops.
