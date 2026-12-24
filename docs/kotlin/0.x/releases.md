# Releases and upgrades

## Versioning scheme

Orbel for Kotlin is an alpha: its first version is `0.1.0-alpha.1`. Its API may still change, and it is not ready for
production. Use it to try Orbel, and tell us what you miss.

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
| 0.x | 21 | Alpha: the last version alone gets fixes |

## What is not there yet

This version covers less than Orbel in the other languages. Each line is a gap, not a choice:

| Missing | What to do meanwhile |
| --- | --- |
| The MCP server and the MCP endpoint | An agent reads `orbel routes --json` and `orbel openapi`, see [AI coding agents](./ai-agents) |
| Forms and file uploads | A body is JSON: another type answers `415` |
| The page `/docs` | `GET /openapi.json` serves the document, in debug, see [OpenAPI](./openapi) |
| `make api`, `version new`, `version deprecate`, `ai install`, `up`, `down`, `logs` | Write the code by hand, and call `docker compose` |
| The roles of the files of a flat domain | `orbel check` holds the layers of a domain, not yet these [roles](./structure#the-role-of-each-file) |

## Upgrading

The version of Orbel is one line of `build.gradle.kts`. Change it, then run `orbel check`:

```kotlin
plugins {
    id("com.orbelhq.orbel") version "0.1.0-alpha.1"
}
```

The [upgrade guide](https://github.com/orbelhq/kotlin-framework/blob/0.x/UPGRADE.md) says what a project changes for
each version, and the [changelog](https://github.com/orbelhq/kotlin-framework/blob/0.x/CHANGELOG.md) lists every change.
