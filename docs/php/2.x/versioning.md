# Versioning

## Introduction

Once clients depend on your API, an endpoint can no longer change its contract. Orbel lets you publish a new
version next to the old one instead: each version of the API has its own routes files, served under its own
prefix.

```text
routes/
├── v1.php            → /v1/...
├── v1/products.php   → /v1/products...
├── v2.php            → /v2/...
└── v2/products.php   → /v2/products...
```

## Starting a new version

The `version:new` command starts the next version. It copies the routes files of the last version, `routes/v1.php`
and each file of `routes/v1/`, to `routes/v2.php` and `routes/v2/`:

```bash
orbel version:new
```

`/v2` then answers next to `/v1`, which stays untouched. A version that changes only a few endpoints declares those in
its file of `routes/v2/`, such as `routes/v2/users.php`, with new controllers or resources, such as `UserResourceV2`,
and keeps sharing the other files of the domain.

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
