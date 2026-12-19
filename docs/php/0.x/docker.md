# Docker with Capsule

Capsule (`orbel/capsule`, installed in every new project) is the Docker environment of Orbel. Docker is
the only thing to install on your machine.

```bash
orbel capsule:install --php=8.4 --with=postgres,redis
orbel up
```

`capsule:install` writes `compose.yaml` (FrankenPHP in worker mode, code mounted and reloaded on every
change) and adds the matching keys to `.env`. Run it again at any time to change the services.

| Option | Values | Default |
| --- | --- | --- |
| `--php` | `8.2`, `8.3`, `8.4`, `8.5` | `8.4` |
| `--with` | `postgres`, `mysql`, `redis` | none |

| Service | Image | Host and port from the API |
| --- | --- | --- |
| PostgreSQL | `postgres:17-alpine` | `postgres:5432` |
| MySQL | `mysql:8.4` | `mysql:3306` |
| Redis | `redis:7-alpine` | `redis:6379` |

The `api` service has a health check on [`GET /health`](./responses#health), so `docker compose ps`
shows when the API answers. `orbel down` stops the services and `orbel logs -f api` follows the logs.

Data is kept in Docker volumes. To change the PHP version later, set `PHP_VERSION` in `.env`, then
`docker compose build api`.
