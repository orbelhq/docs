# Upgrade guide

## Introduction

This page says what to change in your project when you move it to a newer version, the newest first. A version that is
not listed needs nothing but the update of its number. Before `1.0`, a version may break your code: see
[Releases](./releases#versioning-scheme).

## Updating a project

The version of Orbel is one line of `build.gradle.kts`. Work on a branch, and change it:

```kotlin
plugins {
    id("com.orbelhq.orbel") version "0.1.0-rc.1"
}
```

Read the sections of this page between your version and the new one, then run the checks of your project:

```bash
orbel check
```

The files of the skeleton, such as `Dockerfile`, `compose.yaml` and `AGENTS.md`, belong to your project, so Gradle does
not touch them. Compare them with those of a new project when you want what changed there.

Go through several versions at once if you like: do the sections in order, the oldest first. Every change of every
release, new features included, is in the
[changelog](https://github.com/orbelhq/kotlin-framework/blob/0.x/CHANGELOG.md).

## To 0.1.0-rc.1

In a domain [in layers](./layers), the folder `http/` becomes `interfaces/`. A flat domain changes nothing, and the API
runs as before. For each domain in layers, here `orders`:

1. Move the folder:

   ```bash
   git mv src/main/kotlin/orders/http src/main/kotlin/orders/interfaces
   ```

2. In the sources and the tests, write `orders.interfaces` in place of `orders.http`, in the lines `package` and
   `import`.
3. Put the imports in order, then check:

   ```bash
   ./gradlew ktlintFormat
   orbel check
   ```

`infrastructure/http/`, for the client of another API, keeps its name.

## To 0.1.0-alpha.12

`orbel check` refuses a database that goes through a class or a function of Orbel in the routes, a module or
`bootstrap/`, such as `Created(app.database)`. Give `app` to the constructor of the service, or of an adapter in
`infrastructure/`.

## To 0.1.0-alpha.11

The API runs as before, but `orbel check` now holds [the role of each file](./structure#the-role-of-each-file):

| What it finds | What to do |
| --- | --- |
| `app.table(...)` or `app.database.query(...)` in the routes, a module or `bootstrap/` | Move it to the service, or to an adapter in `infrastructure/`, which receives `app` |
| `val table = app.table(...)`, or a constructor with `val app: OrbelApp` | Add `private`, or drop `val` |
| `fun find(id: UserId) = table.find(id)` in a service | Write what it gives, `: User`, or make it private |
| A file of another name that reads the tables for the routes or a controller, such as `UserSearch.kt` | Call it from the service |
| A class `UserController` in `UserService.kt` | Move it to `UserController.kt` |
| A service that uses HTTP or a response | Give back the model: the controller makes the response |
| The infrastructure, a response or a controller of another domain | Call the service of this domain |
| A middleware of `bootstrap/middleware/` that knows a domain | Move it to the folder of the domain, and give it to its routes |

`DatabaseSessions(app.database)` stays in `bootstrap/`.

## To 0.1.0-alpha.7

`dialect.upsert(emptyList())` becomes `dialect.keepsExisting`. MySQL counts one row for it whether the row is new or
not: to do something once for each id, create the row and catch `TakenValue`.

## To 0.1.0-alpha.6

What the requests read of the database at the same time shares an eighth of the memory of Java, and a request beyond it
answers `503`:

- In a container, Java takes a quarter of the memory by itself. Set `JAVA_OPTS=-XX:MaxRAMPercentage=50` to give it half,
  as the `Dockerfile` of a new project does.
- A route that reads a large export at once reads it in pages instead.

## To 0.1.0-alpha.4

- The [log](./logging#what-orbel-logs-for-you) says `outage` for a database that does not answer. An alert on
  `internal error` no longer sees it: watch both.
- The message `response cut after WRITE_TIMEOUT` becomes `no answer in time: WRITE_TIMEOUT`.
- A handler that needs the last 2 seconds of [`WRITE_TIMEOUT`](./configuration#timeouts) needs a larger one.

## To 0.1.0-alpha.3

- Behind a proxy, name it in [`TRUSTED_PROXIES`](./rate-limiting#behind-a-proxy): otherwise all its connections count as
  those of one client.
- A query longer than 30 seconds needs a larger [`DATABASE_TIMEOUT`](./database#slow-queries).
