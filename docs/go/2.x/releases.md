# Releases

## Versioning scheme

Orbel follows Semantic Versioning. The core (`github.com/orbelhq/go-framework/v2`) and the skeleton
([orbelhq/go](https://github.com/orbelhq/go)) share the same major and minor numbers: the skeleton 2.1 requires the
core v2.1.

| Change | Example | What it holds |
| --- | --- | --- |
| Patch | `2.0.1` | Bug and security fixes only |
| Minor | `2.1.0` | New features, never a break |
| Major | `3.0.0` | Breaking changes, in a new module path `github.com/orbelhq/go-framework/v3` |

No exported name, signature or behavior of a minor or patch release breaks code that compiles against an earlier 2.x,
except what this guide calls experimental. Packages under `internal/` are not part of the API.

A deprecated name keeps working until the next major version. Its doc comment has a paragraph that starts with
`Deprecated:`, which gopls and pkg.go.dev show.

## Support policy

| Version | Go | Bug fixes until | Security fixes until |
| --- | --- | --- | --- |
| 2.x | 1.26.12 or later | 2028-06-23 | 2028-12-23 |
| 1.x | 1.26.12 or later | 2028-06-21 | 2028-12-21 |

The 0.x versions are no longer supported.

## Upgrading

The [upgrade guide](./upgrading) says what to change in a project, from one version to the next, and how to move from
1.x to 2.x. Every change of every release is listed in the
[changelog](https://github.com/orbelhq/go-framework/blob/2.x/CHANGELOG.md).
