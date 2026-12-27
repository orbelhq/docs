# Versioning

## Introduction

Once clients depend on your API, an endpoint can no longer change its contract. Orbel lets you publish a new
version next to the old one instead, served under its own prefix. `bootstrap/app.php` says how many versions the API has:

```php
return static fn(Application $app): Application => $app
    ->versions(2)
    ->throttle(requests: 60, seconds: 60);
```

A domain that has `UserV2Routes` answers version 2 with it. A domain without one answers version 2 as version 1.

Adding a route or a field to a response breaks no client, so it needs no new version. Removing or renaming a field,
requiring a new one and answering another status do.

## Starting a new version

The `version new` command opens the next version, in `bootstrap/app.php`:

```bash
orbel version new
```

`/v2` then answers next to `/v1`, which stays untouched. For a domain that changes, write its routes of version 2 beside the
first ones, in `src/Users/UserV2Routes.php`:

```php
namespace App\Users;

use Orbel\Routing\Group;
use Orbel\Routing\Route;

final class UserV2Routes
{
    /**
     * @return list<Route|Group>
     */
    public static function all(): array
    {
        return [
            Route::get('/users/{id:int}', [UserV2Controller::class, 'show'])
                ->summary('Show a user'),
        ];
    }
}
```

This list replaces the one of version 1: name in it every route that version 2 keeps. An empty list drops the domain from
version 2. `UserV2Controller` answers with a `UserV2Response`. The service, the model and the table stay shared.

Orbel waits for `versions(2)` to serve `UserV2Routes`, so you may write it before you open the version. `orbel routes` names
what waits.

## The `Accept-Version` header

A client may also call a path without its prefix and choose the version with the `Accept-Version` header:

```bash
# served by /v1/users/1
curl http://localhost:8000/users/1 -H 'Accept-Version: 1'
```

## Deprecating a version

When a version is about to go away, announce it with the `version deprecate` command:

```bash
orbel version deprecate 1 --sunset=2027-07-01
```

The command adds a line to `bootstrap/app.php`, with the day of today and the day the version stops answering:

```php
return static fn(Application $app): Application => $app
    ->versions(2)
    ->deprecate(1, '2027-01-01', '2027-07-01')
    ->throttle(requests: 60, seconds: 60);
```

Every response of `/v1` then carries the `Deprecation` header (RFC 9745) and the `Sunset` header (RFC 8594), so
clients see the dates before the version goes away. To tell them what to do, link the page that explains the change, after
the line of `deprecate`:

```php
->deprecationLink(1, 'https://example.com/changes/v2')
```

The responses then carry it in a `Link` header. The headers are an announcement: Orbel goes on serving the version after
that day.
