# Routing

## Introduction

Every endpoint of an Orbel API is declared in the routes of its domain. A route ties an HTTP method and a path to the
function that answers it. Orbel reads the types of that function to validate requests and to write the OpenAPI document,
so an endpoint is described once.

## Basic routing

A route is a value. The routes of a domain are a list, which a function named after its model gives:

```kotlin
import com.orbelhq.orbel.foundation.OrbelApp
import com.orbelhq.orbel.routing.Routes
import com.orbelhq.orbel.routing.routes

/** The routes of the users, that `bootstrap/Routes.kt` lists in a version. */
fun userRoutes(app: OrbelApp): Routes {
    val users = UserController(UserService(app))
    return routes {
        get("/users") {
            summary = "List the users"
            handle(users::list)
        }
        get("/users/{id:int}") {
            summary = "Show a user"
            handle(users::show)
        }
        post("/users") {
            summary = "Create a user"
            handle(users::create)
        }
    }
}
```

### The routes file

`bootstrap/Routes.kt` lists the domains that each version serves:

```kotlin
fun api(config: Config): OrbelApp {
    val app = createApp(config)
    app.version(
        1,
        userRoutes(app),
        productRoutes(app),
    )
    app.seeds(::seedUsers)
    return app
}
```

Every route of a version is served under its prefix, so the `/users` route above answers on `/v1/users`. The
application takes these calls. The ones about the domains go in `bootstrap/Routes.kt`, and what every domain shares in
`bootstrap/App.kt`:

| Call | File | Effect |
| --- | --- | --- |
| `version(1, userRoutes(app), ...)` | `Routes.kt` | Serves the routes of these domains under `/v1`, see [Versioning](./versioning) |
| `deprecate(1, Deprecation(...))` | `Routes.kt` | Announces the end of a version, and links the page that explains it |
| `routes(webhookRoutes(app))` | `Routes.kt` | Serves routes outside every version, such as the webhook of a provider |
| `seeds(::seedUsers)` | `Routes.kt` | Names the [seeds](./database#seeding) that `orbel db seed` runs, in order |
| `sessions<SignedIn>()` | `Routes.kt` | Makes the [sessions](./sessions) of the API, for the domains that need them |
| `use(...)` | `App.kt` | Runs [middleware](./middleware) around every route |
| `checks { ... }` | `App.kt` | Adds what the API needs besides its database, see [Health](./responses#health) |

### Available methods

Orbel has a function for each HTTP method an API needs. Each one takes a path and a block, which `handle` completes:

```kotlin
get(path) { handle(users::list) }
post(path) { handle(users::create) }
put(path) { handle(users::replace) }
patch(path) { handle(users::update) }
delete(path) { handle(users::delete) }
```

The handler is a `suspend` function, most often a method of the [controller](./controllers) of the domain. It takes three
arguments at most, and the type of each one says [what it reads](./controllers#reading-the-request).

You never declare `HEAD` or `OPTIONS` routes yourself. A `HEAD` request is served by the `GET` route of the same
path, without the body, and Orbel answers `OPTIONS` for every known path.

> [!NOTE]
> The routes are checked when the application starts. A path declared twice, a parameter that no argument takes or two
> options that contradict each other stop the start. The message lists every mistake, so they are all found before the
> first request.

## Route parameters

A segment wrapped in braces captures a part of the path:

```kotlin
get("/users/{id:int}") {
    summary = "Show a user"
    handle(users::show)
}
```

The handler receives it as an argument. Give each id a class of its own, so that the compiler refuses the id of a product
where a user is expected. A `value class` costs nothing at run time:

```kotlin
@JvmInline
@Serializable
value class UserId(
    val value: Long,
)
```

```kotlin
suspend fun show(id: UserId): UserResponse = service.find(id).toResponse()
```

A parameter has one of three types, and a request whose segment does not match it receives a `404`, before your code
runs:

| Parameter | Matches | Type of the argument |
| --- | --- | --- |
| `{id:int}` | An integer from 0 | `Long`, or a `value class` of one |
| `{key:uuid}` | A UUID | `Uuid`, or a `value class` of one |
| `{slug}` | Any single segment | `String`, or a `value class` of one |

When a path has several parameters, the arguments take them in the order of the path. Give each its own
type, such as a value class: the API does not start with two parameters of one type. The same types appear in the
OpenAPI document, so the clients of your API see them too.

## Describing a route

The block of a route completes the contract of the endpoint:

```kotlin
post("/purchases") {
    summary = "Buy a product"
    requireSession(sessions)
    idempotent()
    handle(purchases::create)
}
```

| Option | Effect |
| --- | --- |
| `summary` | What the endpoint does, shown in OpenAPI |
| `requireSession(sessions)` | Answers `401` without a valid [session](./sessions) |
| `requirePrecondition()` | Answers `428` to a write without [`If-Match`](./http#requiring-the-header) |
| `precondition()` | Says that the handler checks `If-Match` through its `Call`; an argument `Precondition` says it by its type |
| `idempotent()` | Runs a request once, however many times it is sent, see [Idempotent requests](./idempotency) |
| `cache(1.hours)` | Lets clients reuse the answer of a `GET` for a while |
| `header("X-Total", "How many rows")` | Describes a header of the response in OpenAPI |
| `use(...)` | Runs [middleware](./middleware) around this route only |
| `maxBody` | The largest body, in bytes: `maxBody = 1024 * 1024` for 1 MiB. It is 128 KiB by default |

The input and the answer are not in this list: they come from the types of the handler.

> [!TIP]
> Give every route a `summary`. It is the first thing a reader of your OpenAPI document and an AI agent see of
> the endpoint.

## Route groups

A group shares a prefix, a session or middleware between several routes, so you write them once:

```kotlin
group("/me") {
    requireSession(sessions)
    get("") {
        summary = "Show my account"
        handle(accounts::show)
    }
    delete("/session") {
        summary = "Sign out"
        handle(accounts::signOut)
    }
}
```

Groups may be nested: the prefix and the middleware of the outer group come first.

## Standard handlers

Some endpoints do not answer JSON, such as a file to download or the metrics of the process. Their handler gives a
`Response`, which Orbel sends as it is:

```kotlin
/** Answers the metrics of the process, in the text that a monitoring tool reads. */
class MetricsController {
    suspend fun show(): Response {
        val threads = "jvm_threads ${Thread.activeCount()}\n"
        return Response(200, Headers("Content-Type" to "text/plain; charset=utf-8"), threads.encodeToByteArray())
    }
}
```

The route is declared like any other. To serve it outside every version, give its domain to `routes`:

```kotlin
app.routes(metricsRoutes())
```

Orbel answers `/health`, `/ready` and `/openapi.json` itself, and keeps `/docs` and `/mcp` for a later version: a route
cannot take these paths.

## How requests are matched

A text of a path wins over a parameter, whatever the order of the list: `/users/me` is never taken for `/users/{name}`.
A place in a path holds one parameter: with `/users/{id:int}` and `/users/{name}` in the same API, the start fails, and
the message names the two. When no route matches, Orbel answers with an error that follows the HTTP specification:

| Request | Answer |
| --- | --- |
| `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | The route of that method |
| `HEAD` | The `GET` route, without the body |
| `OPTIONS` | `204` with an `Allow` header listing the methods of the path |
| Another method on a known path | `405` with an `Allow` header |
| An unknown path | `404` |

## Listing your routes

The `routes` command prints every route of the application, with its method, path and summary:

```bash
orbel routes
```

When a script or an AI agent reads the list, ask for JSON instead. Each route then carries its version and the schema of
its input:

```bash
orbel routes --json
```
