# Releases and upgrades

Orbel follows Semantic Versioning. The core (`orbel/framework`), the skeleton (`orbel/php`) and Capsule
(`orbel/capsule`) move together: they share the same minor number during 0.x. A 0.3 project requires
`orbel/framework` ^0.3.

| Change | Before 1.0 | From 1.0 |
| --- | --- | --- |
| Patch (`0.3.1`) | Bug and security fixes only | Same |
| Minor (`0.4.0`) | New features; may break, every break is in `UPGRADE.md` | New features, no break |
| Major (`2.0.0`) | — | Breaking changes, once a year |

From 1.0, each major version gets bug fixes for 18 months and security fixes for 2 years. A feature is
deprecated in a minor version (with an `E_USER_DEPRECATED` notice) and removed in the next major.

## Upgrade

Update the three packages together:

```bash
composer require orbel/framework:^0.3 && composer require --dev orbel/capsule:^0.3
```

Then read the matching section of
[UPGRADE.md](https://github.com/orbelhq/php-framework/blob/0.x/UPGRADE.md) and run `./orbel check`.

Every change is listed in the
[changelog](https://github.com/orbelhq/php-framework/blob/0.x/CHANGELOG.md).
