---
lastUpdated: false
editLink: false
title: 'Orbel 0.5: from prototype to demo, faster'
description: Shorter resources, test helpers, fake data, SQL storage with a one-command eject, session cookies, a request ID and a health endpoint.
date: 2026-12-19T20:00:00Z
category: Release
sidebar: false
aside: false
---

# Orbel 0.5: from prototype to demo, faster

Orbel is built to design an API and try it the same day. Orbel 0.5 removes more of the code that stands
between the idea and the demo.

## Resources without a constructor

A resource extends `Resource` and only writes `toArray()`. `$this->email` reads the field of the model:

```php
/**
 * @extends Resource<User>
 */
final class UserResource extends Resource
{
    public function toArray(): array
    {
        return ['id' => $this->id, 'email' => $this->email];
    }
}
```

The controller returns `UserResource::make($user)`, or `UserResource::collection($this->users->paginate($page))`
for a page. See [Responses](/php/1.x/responses).

## Tests that read like the API

```php
$this->post('/v1/users', ['email' => 'ada@example.com', 'name' => 'Ada'])->assertCreated();
$this->get('/v1/users/1')->assertOk()->assertJsonPath('data.name', 'Ada');
```

Each test gets a fresh application and an empty storage folder. See [Testing](/php/1.x/testing).

## Fake data for demos

`orbel db:seed` runs the files of `database/seeds/` to fill your tables with fake rows. They are the same
on every run, so a demo always looks the same. See [Database](/php/1.x/database#fake-data).

## From JSON to SQL, then to code

`ORBEL_STORAGE=database` stores `$router->resource()` in SQL tables instead of JSON files, with no code
change. When a resource needs business logic, `orbel make:resource Product --eject` turns the line into
a model, a repository, a resource and a controller. `orbel migrate:status` and `orbel make:migration`
complete the migrations. See [Resources in one line](/php/1.x/resources).

## Also in 0.5

- Sessions in an `HttpOnly` cookie for browsers, with a CSRF check: `SESSION_COOKIE=true`.
- `orbel version:new` and `orbel version:deprecate 1 --sunset=2027-07-01`.
- `orbel down`, `orbel logs` and `orbel about`.
- `X-Request-Id` on every response, and one readable log line per request in debug.
- `GET /health`, with a Docker health check in Capsule 0.5.
- A stricter CI for the framework itself: size and complexity limits, 90 % coverage, no duplication.

## Upgrade

Update `orbel/framework`, `orbel/php` and `orbel/capsule` to `^0.5` together. Nothing breaks; the
[upgrade guide](https://github.com/orbelhq/php-framework/blob/1.x/UPGRADE.md) lists the optional moves.
