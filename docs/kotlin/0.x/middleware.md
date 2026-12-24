# Middleware

## Introduction

Middleware inspect and filter the requests that reach your application. A middleware may refuse a request that does not
say who sends it, limit how often a client calls the API, or add a header to every response. An Orbel middleware is a
function that receives the request and what comes next.

## Defining middleware

A middleware either answers, or calls `next` to let the rest answer. This one only lets the requests that name their
client through:

```kotlin
import com.orbelhq.orbel.http.HttpProblem
import com.orbelhq.orbel.http.Middleware

/** Refuses a request that does not name its client. */
val requireClient =
    Middleware { exchange, next ->
        if ("X-Client" !in exchange.request.headers) throw HttpProblem(403, "Name your client in X-Client.")
        next()
    }
```

The client of a refused request receives problem details, as for any other error of the API. A middleware may also
change the answer of the rest, with the headers that it gives to `with`:

```kotlin
/** Says which server answered. */
val servedBy = Middleware { _, next -> next().with("X-Served-By" to "orbel") }
```

Write a middleware in a file of its own. Its place depends on who uses it:

| Middleware | File |
| --- | --- |
| For every route, registered in `bootstrap/App.kt` | `bootstrap/middleware/ServedBy.kt` |
| For the routes of one domain | The folder of that domain, `src/main/kotlin/stats/RequireClient.kt` |

A domain cannot use a file of `bootstrap/`, which already uses the domain: `orbel check` refuses that cycle.

The exchange holds the `request`, the `address` of the client and the `id` of the request. A rule that needs
the [session](./sessions#checking-a-role), a table or a domain is no work for a middleware: write it in the controller
or in the service.

> [!WARNING]
> Every request goes through the same middleware, several at once. Never store the data of a request in a variable of its
> file.

## Registering middleware

### Around some routes

To run a middleware around one route, add it with `use`, in the block of the route:

```kotlin
post("/sessions") {
    summary = "Sign in"
    use(throttle(requests = 5, window = 1.minutes))
    handle(accounts::signIn)
}
```

For several routes, a [group](./routing#route-groups) writes it once:

```kotlin
group("/admin") {
    requireSession(sessions)
    use(requireClient)
    get("/stats") {
        summary = "Show what each user spent"
        handle(stats::show)
    }
}
```

They run after the route is found, in the order that you write them, before the session, the validation and the
controller.

### Around every route

To run a middleware for every request, register it in `bootstrap/App.kt`, the first one outermost:

```kotlin
fun createApp(config: Config): OrbelApp =
    OrbelApp(config).apply {
        use(cors("https://app.example.com"), servedBy, throttle(requests = 60, window = 1.minutes))
    }
```

These run before the route is found, so they see every response, the errors included (`404`, `405`, `422`). Only `GET
/health`, `GET /ready`, the `421` to an unknown host and, in debug, `/openapi.json` answer before them.

## Built-in middleware

| Middleware | Page |
| --- | --- |
| `cors(origins, credentials)` | [CORS](./cors) |
| `throttle(requests, window)` | [Rate limiting](./rate-limiting) |
