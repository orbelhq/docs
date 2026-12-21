# Releases and upgrades

## Versioning scheme

Orbel follows Semantic Versioning. The core (`orbel/framework`), the skeleton (`orbel/php`) and Capsule
(`orbel/capsule`) move together and share the same major number, so a 1.x project requires `orbel/framework` ^1.0.

| Change | Example | What it holds |
| --- | --- | --- |
| Patch | `1.0.1` | Bug and security fixes only |
| Minor | `1.1.0` | New features, never a break |
| Major | `2.0.0` | Breaking changes, once a year at most |

A feature is deprecated in a minor version, with an `E_USER_DEPRECATED` notice, and removed in the next major
version. Until then, it keeps working.

## Support policy

| Version | PHP | Bug fixes until | Security fixes until |
| --- | --- | --- | --- |
| 1.x | 8.4 or later | 2028-06-20 | 2028-12-20 |

The 0.x versions are no longer supported.

## Upgrading

To upgrade a project, update the packages together:

```bash
composer require orbel/framework:^1.0
composer require --dev orbel/capsule:^1.0
```

Then read the matching section of the
[upgrade guide](https://github.com/orbelhq/php-framework/blob/1.x/UPGRADE.md) and run `orbel check`. Every change
of every release is listed in the
[changelog](https://github.com/orbelhq/php-framework/blob/1.x/CHANGELOG.md).
