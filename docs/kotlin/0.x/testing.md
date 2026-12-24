# Testing

## Introduction

Orbel is built with testing in mind. Tests send requests to the application in memory, without starting a server. The
package `com.orbelhq.orbel.testing` gives each test an API of its own: a SQLite database that the migrations just
created, and an empty cache. Nothing of a test reaches the next one or the development server.

## Writing tests

The tests of the API are in `tests/feature`, a folder per domain, and `orbel make resource` writes those of a new
domain. They use the test library of Kotlin, `kotlin.test`, and compare the status, the headers and the JSON of a
response with what they want:

```kotlin
// tests/feature/users/UserTest.kt
package app.users

import app.bootstrap.api
import com.orbelhq.orbel.testing.at
import com.orbelhq.orbel.testing.data
import com.orbelhq.orbel.testing.json
import com.orbelhq.orbel.testing.testApi
import kotlin.test.Test
import kotlin.test.assertEquals

class UserTest {
    @Test
    fun `creates a user, active, with its location`() =
        testApi(::api) { client ->
            val created = client.post("/v1/users", """{"email": "ada@example.com", "name": "Ada"}""")
            assertEquals(201 to "/v1/users/1", created.status to created.headers["Location"])
            assertEquals(UserResponse(UserId(1), "ada@example.com", "Ada", isActive = true), created.data())
        }

    @Test
    fun `names every wrong field`() =
        testApi(::api) { client ->
            val refused = client.post("/v1/users", """{"email": "ada"}""")
            assertEquals(422, refused.status)
            assertEquals("\"The email field must be a valid email address.\"", "${refused.json().at("errors.email.0")}")
            assertEquals("\"The name field is required.\"", "${refused.json().at("errors.name.0")}")
        }
}
```

Write one test per endpoint, and one per rule that refuses.

### Sending requests

| Method | What it sends |
| --- | --- |
| `get(path)`, `delete(path)` | A request without a body |
| `post(path, json)`, `put(path, json)`, `patch(path, json)` | The text as a JSON body |
| `send(Request("OPTIONS", path))` | Any other request |

The headers are the last arguments of each method: `client.get("/users", "Accept-Version" to "1")`.

### Reading responses

| Call | What it gives |
| --- | --- |
| `response.status`, `response.headers["ETag"]` | The status, a header |
| `response.data<UserResponse>()` | The value in `data`, with its type |
| `response.json().at("meta.total")` | A part of the JSON, by its path |
| `response.text()` | The body, as a text |

## The database of the tests

Each test has a SQLite database in a temporary folder, whatever `DATABASE_URL` says: there is nothing to prepare. The
migrations of the project run on it, so write them in an SQL that SQLite reads too, or test the API on your own server
by hand.

## Using a service

To prepare rows or a session, use `testApp`. It gives the application itself, whose services you call. `TestClient` then
sends requests to it. This test calls a route behind `requireSession`, whose sessions live in the
[database](./sessions#several-servers):

```kotlin
@Test
fun `lets an account read itself`() =
    testApp(::api) { app ->
        AccountService(app).signUp(SignInParams("ada@example.com", "correct horse battery"))
        val sessions = app.sessions<SignedIn>(DatabaseSessions(app.database))
        val token = sessions.start("1", SignedIn(AccountId(1), "member")).token
        val client = TestClient(app.build())
        val shown = client.get("/v1/me", "Authorization" to "Bearer $token")
        assertEquals("ada@example.com", shown.data<AccountResponse>().email)
    }
```

Here `signUp` is a method of the accounts that stores the hash of the password. A seed is tested the same way, with
`app.seed()`, which gives the number of rows that each one added.

## Changing a setting

`testApi` takes the function that declares the API. To give a test settings of its own, change the configuration on the
way:

```kotlin
testApi({ config -> api(config.copy(session = SessionConfig(cookie = true))) }) { client ->
    // the API accepts the session cookie
}
```

## Testing a business rule

A rule of a model needs neither a request nor a database. Give it a model, in `tests/unit`:

```kotlin
class UserRulesTest {
    @Test
    fun `is deactivated once`() {
        val inactive = User("ada@example.com", "Ada").deactivated()
        assertEquals(false, inactive.isActive)
        assertFailsWith<Refusal> { inactive.deactivated() }
    }
}
```

## Running tests

Gradle runs the tests alone, or those of one class:

```bash
./gradlew test
./gradlew test --tests '*UserTest'
```

`orbel check` runs them too, with the format and the rules:

```bash
orbel check
```
