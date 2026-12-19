# Testing

Tests send requests to the application in memory, without a server. Each test of `tests/Feature/`
extends `Tests\TestCase` (itself an `Orbel\Testing\TestCase`), which gives it a fresh application and an
empty storage folder.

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

`$this->get()`, `post()`, `patch()` and `delete()` send a request; headers are the last argument. The
assertions chain:

| Assertion | Checks |
| --- | --- |
| `assertOk()`, `assertCreated()`, `assertNoContent()` | `200`, `201`, `204` |
| `assertNotFound()`, `assertUnprocessable()` | `404`, `422` |
| `assertStatus(409)` | any status; a wrong one fails with the body of the response |
| `assertJson([...])` | the whole JSON body |
| `assertJsonPath('data.email', 'ada@example.com')` | one value, by keys joined with dots |
| `assertHeader('Content-Type', '...')` | one header |

`status()`, `header($name)` and `json()` read the response for any other check.

Write one test per endpoint and one per error case. `orbel make:test Order` starts the file of a
domain, and `orbel check` runs the whole suite.
