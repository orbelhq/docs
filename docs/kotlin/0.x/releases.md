# Releases

## Versioning scheme

Orbel for Kotlin is a release candidate: its last version is `0.1.0-rc.1`. Try it on a real project and tell us what you
miss, but wait for `0.1.0` before you put it in production.

The core (`com.orbelhq:orbel`, on Maven Central) and the skeleton
([orbelhq/kotlin](https://github.com/orbelhq/kotlin)) share the same major and minor numbers. They follow Semantic
Versioning. Before `1.0`, a minor version may break the API:

| Change | Example | What it holds |
| --- | --- | --- |
| Patch | `0.1.1` | Bug and security fixes only |
| Minor | `0.2.0` | New features, and changes that may break your code |

## Support policy

| Version | JDK | State |
| --- | --- | --- |
| 0.x | 21 | Release candidate: the last version alone gets fixes |

## What is not there yet

This version covers less than Orbel in the other languages. Each line is a gap, not a choice:

| Missing | What to do meanwhile |
| --- | --- |
| The MCP server and the MCP endpoint | An agent reads `orbel routes --json` and `orbel openapi`, see [AI coding agents](./ai-agents) |
| Forms and file uploads | A body is JSON: another type answers `415` |
| The page `/docs` | `GET /openapi.json` serves the document, in debug, see [OpenAPI](./openapi) |
| Background jobs | Call a protected route from cron |
| An ORM on the transactions of Orbel | Write the [SQL](./database#running-sql-queries) that a table does not have |
| `make api`, `make seed`, `version new`, `version deprecate`, `ai install` | Write the code by hand |
| `up`, `down`, `logs` | Call `docker compose`, see [Docker](./docker) |
| `db reset` | Delete the SQLite file, then run `orbel migrate` |

## Upgrading

The [upgrade guide](./upgrading) says what to change in a project, from one version to the next. Every change of every
release is listed in the [changelog](https://github.com/orbelhq/kotlin-framework/blob/0.x/CHANGELOG.md).
