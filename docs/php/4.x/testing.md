# Testing

## Introduction

Orbel is built with testing in mind. Tests send requests to the application in memory, without starting a server,
so a whole suite runs in seconds. Each test extends `Orbel\Testing\TestCase`, which gives it an API of its own: tables
that the migrations just created, an empty cache and empty uploads. Nothing of a test reaches the next
one or the development server.

## Writing tests

The tests of the API are in `tests/Feature`, one file per domain, and `orbel make resource` writes those of a new domain. A test sends
requests with `get`, `post`, `put`, `patch` and `delete`, then chains assertions on the response:

```php
namespace Tests\Feature;

use Orbel\Testing\TestCase;

final class UsersTest extends TestCase
{
    public function testAUserIsCreatedThenShown(): void
    {
        $this->post('/v1/users', ['email' => 'ada@example.com', 'name' => 'Ada'])
            ->assertCreated()
            ->assertHeader('Location', '/v1/users/1');

        $this->get('/v1/users/1')->assertOk()->assertJsonPath('data.name', 'Ada');
        $this->get('/v1/users/2')->assertNotFound();
    }

    public function testAnInvalidEmailIsNamed(): void
    {
        $this->post('/v1/users', ['email' => 'nope', 'name' => 'Ada'])
            ->assertInvalid('email')
            ->assertJsonPath('errors.email', ['The email field must be a valid email address.']);
    }
}
```

The headers of a request are the last argument of each method. Write one test per endpoint, and one per rule that
refuses.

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

[Capsule](./docker#adding-a-database-server) creates it for you, `orbel_test`, when it creates its server.

> [!WARNING]
> Every test erases this database and applies the migrations again. Orbel refuses to erase one whose name does not end
> with `_test`, so keep nothing of value under such a name.

## Available assertions

| Assertion | Checks |
| --- | --- |
| `assertOk()`, `assertCreated()`, `assertNoContent()` | `200`, `201`, `204` |
| `assertNotFound()`, `assertUnprocessable()` | `404`, `422` |
| `assertInvalid('email')` | `422`, with this field among the wrong ones |
| `assertStatus(409)` | Any status; a wrong one fails with the body of the response |
| `assertJson([...])` | The whole JSON body |
| `assertJsonPath('data.email', 'ada@example.com')` | One value, by keys joined with dots |
| `assertHeader('Content-Type', '...')` | One header |

For any other check, `status()`, `header($name)` and `json()` read the response.

## Using a service

The `service` method gives a service of the application, to prepare rows or a session. This test calls a route behind
`requireSession`:

```php
public function testAnAccountReadsItself(): void
{
    $account = $this->service(AccountService::class)->create(CreateAccountParams::of([
        'email' => 'ada@example.com',
        'password' => 'correct horse battery',
    ]));
    $session = $this->service(Sessions::class)->start((string) $account->id, ['role' => 'member']);

    $this->get('/v1/me')->assertStatus(401);
    $this->get('/v1/me', ['Authorization' => 'Bearer ' . $session->token])
        ->assertOk()
        ->assertJsonPath('data.email', 'ada@example.com');
}
```

`$this->app()->seed()` runs the [seeds](./database#seeding), and gives the number of rows that each one added.

## Changing a setting

The tests run with the settings of `.env`, over which `settings` sets those that a test needs. Add yours, and keep those of
the parent:

```php
use Override;

#[Override]
protected function settings(): array
{
    return ['APP_DEBUG' => 'false'] + parent::settings();
}
```

## Testing a business rule

A rule of a model needs neither a request nor a database. Make a model, then call the rule, in `tests/Unit`:

```php
public function testAUserIsDeactivatedOnce(): void
{
    $user = new User();
    $user->deactivate();

    $this->expectException(RefusedException::class);

    $user->deactivate();
}
```

A new model has only the fields with a value in its class. When a rule reads another one, write a
[feature test](#using-a-service) that stores the model first.

## Running tests

`orbel check` runs the whole suite, with the code style and the static analysis:

```bash
orbel check
```
