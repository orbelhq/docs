# Versioning

## Introduction

Once clients depend on your API, an endpoint can no longer change its contract. Orbel lets you publish a new
version next to the old one instead: `bootstrap/Routes.kt` lists the domains of each version, served under its own
prefix.

```kotlin
app.version(1, userRoutes(app), productRoutes(app))
app.version(2, userRoutesV2(app), productRoutes(app))
```

Adding a route or a field to a response breaks no client, so it needs no new version. Removing or renaming a field,
requiring a new one and answering another status do.

## Starting a new version

A new version is a second call of `version`, in `bootstrap/Routes.kt`, with every domain that it serves. `/v2` then
answers next to `/v1`, which stays untouched. A domain that does not change is listed in both.

For a domain that changes, write what differs in a file of its own, beside the first version. Here, version 2 says
`status` in place of `is_active`:

```kotlin
// src/main/kotlin/users/UserV2.kt

/** The JSON of a user in version 2, which says `status` in place of `is_active`. */
@Serializable
data class UserResponseV2(
    val id: UserId,
    val email: String,
    val name: String,
    val status: String,
)

fun User.toResponseV2(): UserResponseV2 = UserResponseV2(id, email, name, if (isActive) "active" else "inactive")

/** Answers the routes of the users in version 2. */
class UserControllerV2(
    private val service: UserService,
) {
    suspend fun show(id: UserId): UserResponseV2 = service.find(id).toResponseV2()
}

/** The routes of the users in version 2. */
fun userRoutesV2(app: OrbelApp): Routes {
    val users = UserControllerV2(UserService(app))
    return routes {
        get("/users/{id:int}") {
            summary = "Show a user"
            handle(users::show)
        }
    }
}
```

List `userRoutesV2(app)` in the second version, in place of `userRoutes(app)`. The service, the model and the table
stay shared.

## The `Accept-Version` header

A client may also call a path without its prefix and choose the version with the `Accept-Version` header:

```bash
# served by /v1/users/1
curl http://localhost:8000/users/1 -H 'Accept-Version: 1'
```

## Deprecating a version

When a version is about to go away, announce it with `deprecate`, in `bootstrap/Routes.kt`, after the version itself:

```kotlin
app.deprecate(
    1,
    Deprecation(
        since = Instant.parse("2027-01-01T00:00:00Z"),
        sunset = Instant.parse("2027-07-01T00:00:00Z"),
        link = "https://example.com/changes/v2",
    ),
)
```

| Value | Meaning |
| --- | --- |
| `since` | The day from which the version is deprecated |
| `sunset` | The day the version stops answering, optional |
| `link` | The page that tells the clients what to do, optional |

Every response of a route of `/v1` then carries the `Deprecation` header (RFC 9745), and the `Sunset` header (RFC 8594)
and the `Link` header when you gave them. Clients see the dates before the version goes away:

```http
Deprecation: @1798761600
Sunset: Thu, 01 Jul 2027 00:00:00 GMT
Link: <https://example.com/changes/v2>; rel="deprecation sunset"
```

The headers are an announcement: on the last day, remove the call of the version yourself.
