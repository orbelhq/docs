# Versioning

Each version of the API is its own routes file. Adding `routes/v2.php` serves a second version under
`/v2`, next to `/v1`, without touching it.

```text
routes/
├── v1.php   → /v1/...
└── v2.php   → /v2/...
```

`orbel version:new` starts the next version: it copies the last `routes/vN.php` to `routes/vN+1.php`.

A version that changes only a few endpoints declares those in `v2.php` with new controllers or
resources (`UserResourceV2`), and keeps the other files of the domain shared.

## The `Accept-Version` header

A client can also call a path without its prefix and choose the version with a header:

```bash
# served by /v1/users/1
curl http://localhost:8000/users/1 -H 'Accept-Version: 1'
```

## Deprecate a version

Announce the end of a version with one command:

```bash
orbel version:deprecate 1 --sunset=2027-07-01
```

It writes the dates in `config/versions.php` (deprecated today, removed at the sunset date), which the
application reads. You can also set them in code, in `bootstrap/app.php`:

```php
$app = Application::create(dirname(__DIR__));
$app->versions()->deprecate(
    1,
    new DateTimeImmutable('2027-01-01'),   // deprecated from this date
    new DateTimeImmutable('2027-07-01'),   // removed at this date
);

return $app;
```

Every response of `/v1` then carries the `Deprecation` header (RFC 9745) and the `Sunset` header
(RFC 8594), so clients see the dates before the version goes away.
