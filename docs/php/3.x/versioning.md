# Versioning

## Introduction

Once clients depend on your API, an endpoint can no longer change its contract. Orbel lets you publish a new
version next to the old one instead: `bootstrap/routes.php` lists the domains of each version, served under its own
prefix.

```php
return static fn(Application $app): Application => $app
    ->version(1, UserRoutes::all(), OrderRoutes::all())
    ->version(2, UserV2Routes::all(), OrderRoutes::all());
```

Adding a route or a field to a response breaks no client, so it needs no new version. Removing or renaming a field,
requiring a new one and answering another status do.

## Starting a new version

The `version new` command starts the next version. In `bootstrap/routes.php`, it adds a line that lists the domains of the last
version:

```bash
orbel version new
```

`/v2` then answers next to `/v1`, which stays untouched. Remove the domains that the new version drops. For a domain
that changes, write its routes of version 2 beside the first ones:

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

`UserV2Controller` answers with a `UserV2Response`. List `UserV2Routes::all()` in the second version, in place of
`UserRoutes::all()`. The service, the model and the table stay shared.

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

The command adds a line to `bootstrap/routes.php`, with the day of today and the day the version stops answering:

```php
return static fn(Application $app): Application => $app
    ->version(1, UserRoutes::all(), OrderRoutes::all())
    ->deprecate(1, '2027-01-01', '2027-07-01')
    ->version(2, UserV2Routes::all(), OrderRoutes::all());
```

Every response of `/v1` then carries the `Deprecation` header (RFC 9745) and the `Sunset` header (RFC 8594), so
clients see the dates before the version goes away. To tell them what to do, link the page that explains the change, after
the line of `deprecate`:

```php
->deprecationLink(1, 'https://example.com/changes/v2')
```

The responses then carry it in a `Link` header. The headers are an announcement: on the last day, remove the line of
the version yourself.
