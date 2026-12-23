# Testing

## Introduction

Orbel is built with testing in mind. Tests send requests to the application in memory, without starting a server, so a
whole suite runs in seconds. The entry `@orbel/framework/testing` gives each test an API of its own: tables that the
migrations just created, an empty cache and empty uploads. Nothing of a test reaches the next one or the development
server.

## Writing tests

The tests of the API are in `tests/feature`, a file per domain, and `orbel make resource` writes those of a new
domain. They use the test runner of Node.js, `node:test`, and compare the status, the headers and the JSON of a
response with what they want:

```ts
// tests/feature/users.test.ts
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { testClient } from '@orbel/framework/testing';

import { api } from '../../bootstrap/routes.ts';

test('a user is created with its location, active', async () => {
  const calls = await testClient(api);
  const response = await calls.post('/v1/users', { email: 'ada@example.com', name: 'Ada' });

  assert.deepEqual([response.status, response.headers.get('Location')], [201, '/v1/users/1']);
  assert.deepEqual(await response.json(), {
    data: { id: 1, email: 'ada@example.com', name: 'Ada', active: true },
  });
});

test('an invalid user is refused with every wrong field', async () => {
  const calls = await testClient(api);
  const response = await calls.post('/v1/users', { email: 'ada' });

  assert.equal(response.status, 422);
  assert.partialDeepStrictEqual(await response.json(), {
    errors: { email: ['The email field must be a valid email address.'], name: ['The name field is required.'] },
  });
});
```

Write one test per endpoint, and one per rule that refuses.

### Sending requests

| Method | What it sends |
| --- | --- |
| `get(path)`, `delete(path)` | A request without a body |
| `post(path, body)`, `put(path, body)`, `patch(path, body)` | The body as JSON, or a `FormData` as a form with its files |
| `request(method, path, { body, headers })` | Any other method, such as `OPTIONS` |

The headers are the last argument of each method: `calls.get('/users', { 'Accept-Version': '1' })`.

Each method gives a standard `Response`. To read its `data` with a type, give the schema to `answerOf`, which fails the
test when the JSON does not follow it:

```ts
import { answerOf } from '@orbel/framework/testing';

const user = await answerOf(await calls.get('/v1/users/1'), UserResponse);
```

## The database of the tests

With SQLite, each test has a database in memory: there is nothing to prepare.

`npm test` reads its settings in `.env.test`, not in `.env`. To run the tests on PostgreSQL or MySQL, give them the
`DATABASE_URL` of the server. They use a database of their own: `app_test` when the address names `app`. Create it once,
with the user of the API as its owner:

::: code-group

```sql [PostgreSQL]
CREATE DATABASE app_test OWNER app;
```

```sql [MySQL]
CREATE DATABASE app_test;
GRANT ALL ON app_test.* TO app;
```

:::

The tests share this database, so run their files one after the other:

```bash
DATABASE_URL='postgres://app:<password>@localhost:5432/app' \
  node --env-file=.env.test --test --test-concurrency=1 'tests/**/*.test.ts'
```

> [!WARNING]
> Every test erases this database and applies the migrations again. Orbel refuses to erase one whose name does not end
> with `_test`, so keep nothing of value under such a name.

## Using a service

To prepare rows or a session, build the application yourself with `testConfig`, apply its migrations, and call it with
`client`. This test calls a route behind `requireSession`:

```ts
import { client, testConfig } from '@orbel/framework/testing';

test('an account reads itself', async () => {
  const app = api(testConfig());
  const calls = client(app);

  await app.database.migrate();
  await new AccountService(app.storage).signUp({ email: 'ada@example.com', password: 'correct horse battery' }, 'member');

  const { token } = await app.sessions(SignedIn).start('1', { role: 'member' });
  const refused = await calls.get('/v1/me');
  const shown = await calls.get('/v1/me', { Authorization: `Bearer ${token}` });

  assert.deepEqual([refused.status, shown.status], [401, 200]);
});
```

Here `signUp` is a method of the accounts that stores the hash of the password.

## Changing a setting

Give the settings that a test needs after the declaration of the API, or to `testConfig`:

```ts
const calls = await testClient(api, { sessionCookie: true });
```

## Testing a business rule

A rule of a model needs neither a request nor a database. Give it a model, in `tests/unit`:

```ts
import { RefusedError } from '@orbel/framework/domain';

test('a user is deactivated once', () => {
  const user = { id: 1, email: 'ada@example.com', name: 'Ada', active: true };

  assert.deepEqual(deactivated(user), { active: false });
  assert.throws(() => deactivated({ ...user, active: false }), RefusedError);
});
```

## Running tests

`npm test` runs the tests alone. They must run every line and every function of your code, or the command fails.
`orbel check` runs them too, with the format, the types and the linter:

```bash
orbel check
```
