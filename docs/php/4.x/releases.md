# Releases

## Versioning scheme

Orbel follows Semantic Versioning. The core (`orbel/framework`), the skeleton (`orbel/php`) and Capsule
(`orbel/capsule`) are released separately; a new 4.x project requires `orbel/framework` ^4.0 and `orbel/doctrine` ^1.0.

| Change | Example | What it holds |
| --- | --- | --- |
| Patch | `4.0.1` | Bug and security fixes only |
| Minor | `4.1.0` | New features, never a break |
| Major | `5.0.0` | Breaking changes, once a year |

A feature is deprecated in a minor version, with an `E_USER_DEPRECATED` notice, and removed in the next major
version. Until then, it keeps working.

## Support policy

| Version | PHP | Bug fixes until | Security fixes until |
| --- | --- | --- | --- |
| 4.x | 8.4 or later | To be set at the release | To be set at the release |
| 3.x | 8.4 or later | 2028-06-23 | 2028-12-23 |
| 2.x | 8.4 or later | 2028-06-21 | 2028-12-21 |
| 1.x | 8.4 or later | 2028-06-20 | 2028-12-20 |

The 0.x versions are no longer supported.

## Moving to a new version

The [upgrade guide](./upgrading) says what to change to move from 3.x. Every change of every release is listed in the
[changelog](https://github.com/orbelhq/php-framework/blob/4.x/CHANGELOG.md).
