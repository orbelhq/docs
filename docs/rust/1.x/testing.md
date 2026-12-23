# Testing

## Introduction

Orbel is built with testing in mind. Tests send requests to the application in memory, without starting a server, so a
whole suite runs in seconds. The module `orbel::testing` gives each test an API of its own: tables that the
migrations just created, an empty cache and empty uploads. Nothing of a test reaches the next one or the development
server.

## Writing tests

The tests of the API are in `tests/feature`, a file per domain, which `tests/feature/main.rs` declares.
`orbel make resource` writes those of a new domain. They are standard tests of Cargo, which compare the status, the
headers and the JSON of a response with what they want:

```rust
// tests/feature/users.rs
use std::error::Error;

use orbel::StatusCode;
use orbel::testing::Client;
use serde_json::json;

type Test = Result<(), Box<dyn Error + Send + Sync>>;

#[tokio::test]
async fn creates_a_user_with_its_location() -> Test {
    let client = Client::new(app::api).await?;
    let created = client.post("/v1/users", &json!({ "email": "ada@example.com", "name": "Ada" })).await?;

    assert_eq!((created.status(), created.header("location")), (StatusCode::CREATED, Some("/v1/users/1")));
    assert_eq!(created.at("/data")?, json!({ "id": 1, "email": "ada@example.com", "name": "Ada", "active": true }));
    Ok(())
}

#[tokio::test]
async fn names_every_wrong_field() -> Test {
    let refused = Client::new(app::api).await?.post("/v1/users", &json!({ "email": "ada" })).await?;
    let errors = json!({
        "email": ["The email field must be a valid email address."],
        "name": ["The name field is required."]
    });

    assert_eq!((refused.status(), refused.at("/errors")?), (StatusCode::UNPROCESSABLE_ENTITY, errors));
    Ok(())
}
```

A test gives a `Result`, so it uses `?` where another would use `unwrap`, which `orbel check` refuses.

Write one test per endpoint, and one per rule that refuses.

### Sending requests

| Method | What it sends |
| --- | --- |
| `get(path)`, `delete(path)` | A request without a body |
| `post(path, &body)`, `put(path, &body)`, `patch(path, &body)` | The body as JSON |
| `post_form(path, form)` | A form, `MultipartForm::new().text("caption", "Sunset").file("photo", "ada.png", &png)` |
| `request(method, path)` | Any other request, built step by step |

`request` also adds a header to one request:

```rust
client.request(Method::GET, "/users/1").header(HeaderName::from_static("accept-version"), "1").send().await?
```

`client.with_header(name, value)` gives a client that sends the header with every request.

A response has its `status()`, its `header(name)` and its `body()`. `at("/data/name")` reads one place of the JSON, by
its JSON pointer, and `json::<T>()` the whole.

## The database of the tests

With SQLite, each test has a database in memory: there is nothing to prepare.

With PostgreSQL or MySQL, the tests run on the same server as the API, in a database of their own: `app_test` when
`DATABASE_URL` names `app`. Create it once, with the user of the API as its owner:

::: code-group

```sql [PostgreSQL]
CREATE DATABASE app_test OWNER app;
```

```sql [MySQL]
CREATE DATABASE app_test;
GRANT ALL ON app_test.* TO app;
```

:::

The tests share this database one after the other, so make one `Client` in each test: a second one waits for the first.

> [!WARNING]
> Every test erases this database and applies the migrations again. Orbel refuses to erase one whose name does not end
> with `_test`, so keep nothing of value under such a name.

## Preparing the data

The domains are private to the library of the project, so a test prepares its rows as a client does, with
requests. Here, `POST /v1/accounts` is the route of the project that creates an account:

```rust
/// A client that is signed in.
async fn signed_in() -> Result<Client, Box<dyn Error + Send + Sync>> {
    let client = Client::new(app::api).await?;
    let ada = json!({ "email": "ada@example.com", "password": "correct horse battery" });

    client.post("/v1/accounts", &ada).await?;

    let token = client.post("/v1/sessions", &ada).await?.at("/data/token")?;
    let bearer = format!("Bearer {}", token.as_str().unwrap_or_default());

    Ok(client.with_header(header::AUTHORIZATION, bearer.parse()?))
}

#[tokio::test]
async fn shows_the_account_that_is_signed_in() -> Test {
    assert_eq!(signed_in().await?.get("/v1/me").await?.at("/data/email")?, "ada@example.com");
    Ok(())
}
```

`client.api()` gives the application: `client.api().seed().await?` runs the [seeds](./database#seeding), and
`client.api().storage()` reads its tables with sqlx.

## Changing a setting

A closure changes the settings before the API is built:

```rust
let client = Client::new(|config| app::api(Config { session_cookie: true, ..config })).await?;
```

## Testing a business rule

A rule of a model needs neither a request nor a database. Build the model, then call the rule, in a module `tests` of
the same file:

```rust
// src/users/user.rs

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn is_deactivated_once() -> Result<(), StoreError> {
        let mut user = User { id: 1, email: String::from("ada@example.com"), name: String::from("Ada"), active: true };
        user.deactivate()?;

        assert!(!user.active);
        assert!(matches!(user.deactivate(), Err(StoreError::Refused(_))));
        Ok(())
    }
}
```

## Running tests

`cargo test` runs the tests alone. `orbel check` runs them too, with the format, the strict rules and Clippy, and fails
when a line of your code runs in no test:

```bash
orbel check
```
