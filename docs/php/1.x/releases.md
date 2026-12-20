# Releases and upgrades

Orbel follows Semantic Versioning. The core (`orbel/framework`), the skeleton (`orbel/php`) and Capsule
(`orbel/capsule`) move together: they share the same major number. A 1.x project requires
`orbel/framework` ^1.0.

| Change | Example | What it holds |
| --- | --- | --- |
| Patch | `1.0.1` | Bug and security fixes only |
| Minor | `1.1.0` | New features, never a break |
| Major | `2.0.0` | Breaking changes, once a year at most |

Orbel 1.x gets bug fixes until 2028-06-20 and security fixes until 2028-12-20. A feature is deprecated
in a minor version (with an `E_USER_DEPRECATED` notice) and removed in the next major. 0.x is no longer
supported.

## Upgrade

Update the three packages together:

```bash
composer require orbel/framework:^1.0
composer require --dev orbel/capsule:^1.0
```

Then read the matching section of
[UPGRADE.md](https://github.com/orbelhq/php-framework/blob/1.x/UPGRADE.md) and run `orbel check`.

Every change is listed in the
[changelog](https://github.com/orbelhq/php-framework/blob/1.x/CHANGELOG.md).
