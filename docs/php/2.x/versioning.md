# Versioning

## Introduction

Once clients depend on your API, an endpoint can no longer change its contract. Orbel lets you publish a new
version next to the old one instead: `routes/api.php` lists the domains of each version, served under its own
prefix.

```php
$v1 = [
    Users::routes(...),
    Orders::routes(...),
];

$v2 = [
    Users::routesV2(...),
    Orders::routes(...),
];

return static function (Router $router) use ($v1, $v2): void {
    $router->version(1, ...$v1);
    $router->version(2, ...$v2);
};
```

## Starting a new version

The `version:new` command starts the next version. In `routes/api.php`, it lists the domains of the last version
in the next one, `$v2`, served under `/v2`:

```bash
orbel version:new
```

`/v2` then answers next to `/v1`, which stays untouched. Remove the domains that the new version drops. For a domain
that changes, write its routes of version 2 beside the first ones, such as `src/Users/Interface/UserRoutesV2.php`,
with new controller methods or resources, such as `UserResourceV2`. Its façade gives them as `Users::routesV2()`,
listed in `$v2`. The models and the repositories stay shared. A project that keeps a file per version has them
copied too: `routes/v1.php` and `routes/v1/` to `routes/v2.php` and `routes/v2/`.

## The `Accept-Version` header

A client may also call a path without its prefix and choose the version with the `Accept-Version` header:

```bash
# served by /v1/users/1
curl http://localhost:8000/users/1 -H 'Accept-Version: 1'
```

## Deprecating a version

When a version is about to go away, announce it with the `version:deprecate` command:

```bash
orbel version:deprecate 1 --sunset=2027-07-01
```

The command writes the dates in `config/versions.php`: the version is deprecated from today and removed at the
sunset date. You may also set the dates in code, in `bootstrap/app.php`:

```php
$app = Application::create(dirname(__DIR__));

$app->versions->deprecate(
    1,
    new DateTimeImmutable('2027-01-01'),   // deprecated from this date
    new DateTimeImmutable('2027-07-01'),   // removed at this date
);

return $app;
```

Every response of `/v1` then carries the `Deprecation` header (RFC 9745) and the `Sunset` header (RFC 8594), so
clients see the dates before the version goes away.
