# Releases and upgrades

## Versioning scheme

Orbel follows Semantic Versioning. The core (`@orbel/framework`) and the skeleton
([orbelhq/node](https://github.com/orbelhq/node)) share the same major and minor numbers: the skeleton 1.0 requires the
core 1.0.

| Change | Example | What it holds |
| --- | --- | --- |
| Patch | `1.0.1` | Bug and security fixes only |
| Minor | `1.1.0` | New features, never a break |
| Major | `2.0.0` | Breaking changes |

The public API is every name that `@orbel/framework` and its entries, such as `@orbel/framework/data`, export, and the
behavior that their documentation describes, except what this guide calls experimental. Zod and Kysely are part of it: a
version of one of them that breaks its own API waits for the next major version of Orbel. The rules of the linter may
refuse more code in a minor version, never in a patch.

A deprecated name keeps working until the next major version. Its documentation has a `@deprecated` tag, which your
editor shows with the name that replaces it.

## Support policy

| Version | Node.js | Bug fixes until | Security fixes until |
| --- | --- | --- | --- |
| 1.x | 26 or later | 2028-06-23 | 2028-12-23 |

A minor version may require a newer Node.js. The 0.x versions are no longer supported.

## Upgrading within 1.x

Update the package, then run `orbel check`:

```bash
npm install @orbel/framework@latest
```

## Upgrading from 0.x

The 0.x versions were previews. From `0.1.0-alpha.9`, there is nothing to change in the code. For an older one, the
[upgrade guide](https://github.com/orbelhq/node-framework/blob/1.x/UPGRADE.md) lists the changes of each version. Every
change of every release is in the [changelog](https://github.com/orbelhq/node-framework/blob/1.x/CHANGELOG.md).
