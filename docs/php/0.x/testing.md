# Testing

Tests send requests to the application in memory, without a server. Each test of `tests/Feature/`
extends `Tests\TestCase`, which gives it a fresh application and an empty storage folder.

```php
namespace Tests\Feature;

use Orbel\Testing\TestClient;
use Tests\TestCase;

final class UsersTest extends TestCase
{
    public function testAUserIsCreatedThenShown(): void
    {
        $client = new TestClient($this->app());

        $user = ['email' => 'ada@example.com', 'name' => 'Ada'];
        $created = $client->post('/v1/users', $user);

        self::assertSame(201, $created->status());
        self::assertSame(
            ['data' => ['id' => 1, ...$user]],
            $created->json(),
        );
        self::assertSame(404, $client->get('/v1/users/2')->status());
    }

    public function testAnInvalidUserIsRejected(): void
    {
        $client = new TestClient($this->app());
        $response = $client->post('/v1/users', ['email' => 'nope']);

        self::assertSame(422, $response->status());
        self::assertSame(
            'application/problem+json',
            $response->header('Content-Type'),
        );
    }
}
```

`TestClient` has `get`, `post`, `patch`, `delete` and `request($method, $uri, $json, $headers)`.
`TestResponse` gives `status()`, `header($name)` and `json()`.

Write one test per endpoint and one per error case. `orbel make:test Order` starts the file of a
domain, and `orbel check` runs the whole suite.
