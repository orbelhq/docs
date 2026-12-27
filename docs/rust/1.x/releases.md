# Releases

## Versioning scheme

Orbel follows Semantic Versioning. The core is three crates that share one version, `orbel`, `orbel-console` and
`orbel-check`. The skeleton ([orbelhq/rust](https://github.com/orbelhq/rust)) has the same major and minor numbers: the
skeleton 1.0 requires the core 1.0.

| Change | Example | What it holds |
| --- | --- | --- |
| Patch | `1.0.1` | Bug and security fixes only |
| Minor | `1.1.0` | New features, never a break |
| Major | `2.0.0` | Breaking changes |

The public API is every item that the documentation of `orbel` and `orbel-console` shows, and the behavior that it
describes, except what this guide calls experimental. The crates that it shows, such as Axum, are part of it: a version
of one of them that breaks its own API waits for the next major version of Orbel. The strict rules of `orbel check` may
refuse more code in a minor version, never in a patch.

A deprecated name keeps working until the next major version. The compiler warns where you use it, and names what
replaces it.

## Support policy

| Version | Rust | Bug fixes until | Security fixes until |
| --- | --- | --- | --- |
| 1.x | 1.98 or later | 2028-06-23 | 2028-12-23 |

A minor version may require a newer Rust. The 0.x versions are no longer supported.

## Upgrading

The [upgrade guide](./upgrading) says what to change in a project, from one version to the next. Every change of every
release is listed in the [changelog](https://github.com/orbelhq/rust-framework/blob/1.x/CHANGELOG.md).
