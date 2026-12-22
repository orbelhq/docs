# Testing

## Introduction

Orbel is built with testing in mind. Tests send requests to the application in memory, without starting a server,
so a whole suite runs in seconds. Each test of `tests/Feature` extends `Tests\TestCase`, itself an
`Orbel\Testing\TestCase`, which gives every test a fresh application and a storage folder of its own: its rows,
its cache, its locks and its sessions, so that nothing of a test reaches the next one or the development server.
Code that uses `Database` itself connects with the `DB_*` values: set them in `phpunit.xml.dist`.

## Writing tests

The `make:test` command starts the test file of a domain:

```bash
orbel make:test User   # tests/Feature/UsersTest.php
```

A test sends requests with `get`, `post`, `patch` and `delete`, then chains assertions on the response:

```php
namespace Tests\Feature;

use Tests\TestCase;

final class UsersTest extends TestCase
{
    public function testAUserIsCreatedThenShown(): void
    {
        $this->post('/v1/users', ['email' => 'ada@example.com', 'name' => 'Ada'])
            ->assertCreated()
            ->assertJson(['data' => ['id' => 1, 'email' => 'ada@example.com', 'name' => 'Ada']]);

        $this->get('/v1/users/1')->assertOk()->assertJsonPath('data.name', 'Ada');
        $this->get('/v1/users/2')->assertNotFound();
    }

    public function testAnInvalidUserIsRejected(): void
    {
        $this->post('/v1/users', ['email' => 'nope'])
            ->assertUnprocessable()
            ->assertHeader('Content-Type', 'application/problem+json');
    }
}
```

The headers of a request are the last argument of each method. Write one test per endpoint, and one per error
case.

## Available assertions

| Assertion | Checks |
| --- | --- |
| `assertOk()`, `assertCreated()`, `assertNoContent()` | `200`, `201`, `204` |
| `assertNotFound()`, `assertUnprocessable()` | `404`, `422` |
| `assertStatus(409)` | Any status; a wrong one fails with the body of the response |
| `assertJson([...])` | The whole JSON body |
| `assertJsonPath('data.email', 'ada@example.com')` | One value, by keys joined with dots |
| `assertHeader('Content-Type', '...')` | One header |

For any other check, `status()`, `header($name)` and `json()` read the response.

## Running tests

`orbel check` runs the whole suite, with the code style and the static analysis:

```bash
orbel check
```
