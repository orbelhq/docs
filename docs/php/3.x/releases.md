# Releases

## Versioning scheme

Orbel follows Semantic Versioning. The core (`orbel/framework`), the skeleton (`orbel/php`) and Capsule
(`orbel/capsule`) are released separately; a new 3.x project requires `orbel/framework` ^3.8.

| Change | Example | What it holds |
| --- | --- | --- |
| Patch | `3.0.1` | Bug and security fixes only |
| Minor | `3.1.0` | New features, never a break |
| Major | `4.0.0` | Breaking changes, once a year |

A feature is deprecated in a minor version, with an `E_USER_DEPRECATED` notice, and removed in the next major
version. Until then, it keeps working.

## Support policy

| Version | PHP | Bug fixes until | Security fixes until |
| --- | --- | --- | --- |
| 3.x | 8.4 or later | 2028-06-23 | 2028-12-23 |
| 2.x | 8.4 or later | 2028-06-21 | 2028-12-21 |
| 1.x | 8.4 or later | 2028-06-20 | 2028-12-20 |

From 3.8.2, every change is tested on PHP 8.4, 8.5 and 8.6. The 0.x versions are no longer supported.

## Upgrading

The [upgrade guide](./upgrading) says what to change in a project, from one version to the next, and how to move from
2.x to 3.x. Every change of every release is listed in the
[changelog](https://github.com/orbelhq/php-framework/blob/3.x/CHANGELOG.md).
