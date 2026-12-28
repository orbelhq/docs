---
lastUpdated: false
editLink: false
sidebar: false
aside: false
title: 'Capsule: the Docker environment of an Orbel project'
description: One command picks the PHP version and adds PostgreSQL, MySQL or Redis, in a plain compose.yaml with safe defaults.
date: 2026-12-21T20:00:00Z
category: Product
---

# Capsule: the Docker environment of an Orbel project

> [!WARNING]
> Capsule is being rebuilt, and cannot be added to a project for now. This post describes its first versions.

An API is rarely just code. It runs on a version of PHP, behind a web server, next to a database, and everyone who
works on it needs the same set. Capsule writes that environment for an [Orbel PHP](/blog/orbel-php) project. You
name a PHP version and the services you want, and you get a `compose.yaml` that you can read, commit and share.

This post goes from the first command to the production image, with the details worth knowing along the way.

## One command, one file

Every new Orbel PHP project installs Capsule as a development dependency. To choose the environment, run
`capsule:install` in the project:

```bash
orbel capsule:install --php=8.4 --with=postgres,redis
orbel up
```

The first command writes the files, the second starts the containers. When they are ready, the API answers on
`http://localhost:8000`.

| Option | Values | Default |
| --- | --- | --- |
| `--php` | `8.4`, `8.5` | `8.4` |
| `--with` | `postgres`, `mysql`, `redis`, separated by commas | none |

A value outside this list is refused before anything is written, with the values that work:

```text
Error: PHP 8.3 is not supported; use 8.4, 8.5.
```

> [!NOTE]
> The `orbel` command runs the project's own commands with the PHP of your machine, so it needs PHP 8.4 or later
> there. The web server, the PHP extensions and the databases all stay in the containers.

## What Capsule writes

Capsule adds no hidden layer on top of Docker Compose. Its output is a plain `compose.yaml`, with one block for the
API and one for each service. This is the block of PostgreSQL:

```yaml
postgres:
  image: postgres:17-alpine
  ports:
    - "127.0.0.1:${DB_PORT:-5432}:5432"
  environment:
    POSTGRES_DB: ${DB_DATABASE:-orbel}
    POSTGRES_USER: ${DB_USERNAME:-orbel}
    POSTGRES_PASSWORD: ${DB_PASSWORD:?Set DB_PASSWORD in .env}
  volumes:
    - postgres:/var/lib/postgresql/data
```

It also adds the matching keys to `.env`, so the API knows where its database is without any editing:

```dotenv
DB_CONNECTION=postgres
DB_HOST=postgres
DB_DATABASE=orbel
DB_USERNAME=orbel
DB_PASSWORD=ba889dc4a6806f7d0b6b298da6f47bf2
REDIS_HOST=redis
```

The same keys go to `.env.example`, the file your team shares in Git, with one difference: the password is left
empty there.

### The services

From the API, each service answers on its own name:

| Service | Image | Host and port from the API |
| --- | --- | --- |
| PostgreSQL | `postgres:17-alpine` | `postgres:5432` |
| MySQL | `mysql:8.4` | `mysql:3306` |
| Redis | `redis:7-alpine` | `redis:6379` |

Their data lives in Docker volumes, so it is still there after `orbel down` and the next `orbel up`. The cache and
the sessions of Orbel are kept in files: Redis is there for your own code, through the `redis` extension of the
image.

## Safe defaults

A development environment often ends up with an open port and the password `secret`. Capsule starts from stricter
values:

- **Ports stay on your machine.** Every port is published on `127.0.0.1`, so the API and the database cannot be
  reached from the local network.
- **The password is random.** Capsule draws 32 hexadecimal characters for each project, and a database refuses to
  start without a password.
- **The password stays out of Git.** Only `.env` holds it, and `.env.example` names the key without its value.

## The daily loop

In development, your code is mounted in the container and FrankenPHP runs it in worker mode. The application stays
in memory between two requests, and the workers restart as soon as a file changes. You save, you call the API, and
the new code answers.

Three commands cover the day:

```bash
orbel up            # starts the services
orbel logs -f api   # follows the logs of the API
orbel down          # stops the services
```

They call `docker compose` and pass your options along, so `orbel up -d` starts the containers in the background.
The `api` service checks itself on `GET /health`, and `docker compose ps` shows when it is ready.

If port 8000 is already taken, set `APP_PORT` in `.env`:

```dotenv
APP_PORT=8080
```

## From JSON files to PostgreSQL

An Orbel project stores its rows in JSON files at first, which is enough to design an API. With the PostgreSQL of
Capsule running, the move to SQL takes three steps. First, create a migration:

```bash
orbel make:migration create_products
```

Then write the table in the file it created:

```sql
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    price INTEGER NOT NULL
);
```

Finally, set `STORAGE_DRIVER=database` in `.env`, start the containers again and apply the migration from the `api`
container, where the host `postgres` exists:

```bash
orbel up -d
docker compose exec api php orbel migrate
```

The routes and the controllers do not change. The Database page covers the rest.

> [!WARNING]
> The rows of the JSON files are not copied to the database. Make the move before the data matters, or import it
> yourself.

## Changing your mind

Run `capsule:install` again whenever the project needs something else. It writes `compose.yaml` again from the
options you give, so list every service you want to keep, and set `--php` if you use another version than 8.4.

Two things are worth knowing before you do:

- A key that already exists in `.env` keeps its value, apart from `PHP_VERSION`. To go from PostgreSQL to MySQL,
  remove the `DB_*` keys first, and Capsule writes the new ones.
- A change you made by hand in `compose.yaml` is lost, so check the difference in Git before you commit.

To change only the PHP version, set `PHP_VERSION` in `.env` and build the image again:

```bash
docker compose build api
orbel up
```

## The image you ship

The Dockerfile of Capsule has two targets. `compose.yaml` uses `dev`, and `prod` builds the image you deploy, on the
same base and with the same extensions:

```bash
docker build -f vendor/orbel/capsule/runtime/Dockerfile \
  --target prod --build-arg PHP_VERSION=8.4 -t my-api .
```

The production image holds no development dependency, uses an optimized autoloader, turns debug off and runs as a
user without root rights. Your `.env` is not copied into it: give the settings of production as environment
variables. If the API writes to `storage/`, mount a volume on `/app/storage`.

FrankenPHP starts two workers by default. Set `FRANKENPHP_WORKERS` to match the machine that runs the container.

## Get started

Capsule 1.3 is on [Packagist](https://packagist.org/packages/orbel/capsule). To add it to an existing Orbel
project, on PHP 8.4 or later:

```bash
composer require --dev orbel/capsule
orbel capsule:install --with=postgres
orbel up
```

The Docker with Capsule page is the reference for every option, and the code is on
[GitHub](https://github.com/orbelhq/capsule). If you would rather not install Docker at all,
[Station](/blog/station) runs the same projects from a desktop app.
