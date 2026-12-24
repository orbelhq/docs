# Controllers

## Introduction

A controller holds what answers the endpoints of one domain. The `UserController` answers the requests that
read, create and change users, and the routes of the domain only point to its methods. It knows HTTP and nothing of the
storage: each method calls the service of the domain, and gives its result as a response.

## Writing controllers

A controller is a class that receives its service. Each method is a `suspend` function that answers an endpoint:

```kotlin
import com.orbelhq.orbel.data.Page
import com.orbelhq.orbel.data.PageRequest
import com.orbelhq.orbel.routing.Created

/** Answers the routes of the users. */
class UserController(
    private val service: UserService,
) {
    suspend fun list(
        page: PageRequest,
        params: ListUsersParams,
    ): Page<UserResponse> = service.list(page, params).map(User::toResponse)

    suspend fun show(id: UserId): UserResponse = service.find(id).toResponse()

    /** Answers 201, with the location of what was created. */
    suspend fun create(params: CreateUserParams): Created<UserResponse> = Created(service.create(params).toResponse())
}
```

Once the method exists, point a route to it:

```kotlin
get("/users/{id:int}") {
    summary = "Show a user"
    handle(users::show)
}
```

The `find` method of the service throws the error of an unknown user, which Orbel answers with `404`.

### The usual methods

The controllers that `orbel make resource` writes have the same five methods, and yours may add verbs of the business,
such as `deactivate`:

| Method | Route |
| --- | --- |
| `list` | `GET /users` |
| `show` | `GET /users/{id:int}` |
| `create` | `POST /users` |
| `update` | `PATCH /users/{id:int}` |
| `delete` | `DELETE /users/{id:int}` |
| `deactivate` | `POST /users/{id:int}/deactivate` |

## Reading the request

A method takes three arguments at most, and the **type** of each one says what it reads:

| Type of the argument | What it is |
| --- | --- |
| `Long`, `String`, `Uuid`, or a `value class` such as `UserId` | The next [parameter of the path](./routing#route-parameters) |
| A `@Serializable` class, such as `CreateUserParams` | The query string of a `GET` or a `DELETE`, the JSON body of the others, see [Validation](./validation) |
| `PageRequest` | The page of a list, see [Pagination](./responses#pagination) |
| `Session<SignedIn>` | The session, behind [`requireSession`](./sessions) |
| `Precondition` | The check of `If-Match`, see [Concurrent changes](./http#concurrent-changes-with-if-match) |
| `Call` | The request itself, for what no other type says |

The change of a user reads its id, its body and the header `If-Match`:

```kotlin
/** Changes the fields sent, unless `If-Match` names another version. */
suspend fun update(
    id: UserId,
    params: UpdateUserParams,
    precondition: Precondition,
): UserResponse = service.update(id, params) { precondition.shown(it.toResponse()) }.toResponse()
```

A `Call` gives a header, with `call.request.headers["User-Agent"]`, and the id of the request, with `call.exchange.id`.

A client that leaves cancels the coroutine of its request. A slow call to another service stops with it, when its library
is made of `suspend` functions.

### Services

What a controller needs goes in its constructor, and the routes build it from the application:

```kotlin
val accounts = AccountController(AccountService(app), sessions)
```

| Call | What it gives |
| --- | --- |
| `app.table<User, UserId>("users")` | A [table](./tables), which a service opens |
| `app.database` | The [SQL queries](./database#running-sql-queries) and the transactions |
| `app.sessions<SignedIn>()` | The [sessions](./sessions) |
| `app.cache` | The [cache](./cache) |
| `app.config.logger` | The [log](./logging) |

A constructor takes three values at most.

## Return values

A controller gives a **response**, the public JSON contract of the API. A function beside its class makes it from the
model, so the model can change without breaking the clients. The type that the method returns decides the status:

| Type | Answer |
| --- | --- |
| `UserResponse` | `200` with `{"data": {...}}` |
| `Page<UserResponse>` | `200` with `data` and `meta` |
| `Created<UserResponse>` | `201` with `{"data": {...}}` and `Location: /v1/users/3` |
| `Accepted<ExportResponse>` | `202`, for work that ends later |
| `Reply<UserResponse>` | `200` with headers of your own |
| `Unit` | `204 No Content` |
| `Response` | [What you wrote](./routing#standard-handlers), as it is |

To learn how to write a response, see [Responses and errors](./responses).
