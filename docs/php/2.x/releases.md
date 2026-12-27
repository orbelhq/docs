# Releases

## Versioning scheme

Orbel follows Semantic Versioning. The core (`orbel/framework`), the skeleton (`orbel/php`) and Capsule
(`orbel/capsule`) move together and share the same major number, so a 2.x project requires `orbel/framework` ^2.0.

| Change | Example | What it holds |
| --- | --- | --- |
| Patch | `2.0.1` | Bug and security fixes only |
| Minor | `2.1.0` | New features, never a break |
| Major | `3.0.0` | Breaking changes, once a year at most |

A feature is deprecated in a minor version, with an `E_USER_DEPRECATED` notice, and removed in the next major
version. Until then, it keeps working.

## Support policy

| Version | PHP | Bug fixes until | Security fixes until |
| --- | --- | --- | --- |
| 2.x | 8.4 or later | 2028-06-21 | 2028-12-21 |
| 1.x | 8.4 or later | 2028-06-20 | 2028-12-20 |

The 0.x versions are no longer supported.

## Upgrading

The [upgrade guide](./upgrading) says what to change in a project, from one version to the next. A 2.x project moves to
3.x with [the upgrade guide of 3.x](/php/3.x/upgrading#from-2-x-to-3-0).

Every change of every release is listed in the
[changelog](https://github.com/orbelhq/php-framework/blob/2.x/CHANGELOG.md).
