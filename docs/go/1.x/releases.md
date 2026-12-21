# Releases and upgrades

## Versioning scheme

Orbel follows Semantic Versioning. The core (`github.com/orbelhq/go-framework`) and the skeleton
([orbelhq/go](https://github.com/orbelhq/go)) share the same major and minor numbers: the skeleton 1.0 requires the
core v1.0.

| Change | Example | What it holds |
| --- | --- | --- |
| Patch | `1.0.1` | Bug and security fixes only |
| Minor | `1.1.0` | New features, never a break |
| Major | `2.0.0` | Breaking changes, in a new module path `github.com/orbelhq/go-framework/v2` |

From 1.0, no exported name, signature or behavior of a minor or patch release breaks code that compiles against an
earlier 1.x. Packages under `internal/` are not part of the API.

A deprecated name keeps working until the next major version. Its doc comment starts with `Deprecated:`, which
gopls and pkg.go.dev show.

## Support policy

| Version | Go | Bug fixes until | Security fixes until |
| --- | --- | --- | --- |
| 1.x | 1.26.12 or later | 2028-06-21 | 2028-12-21 |

The 0.x versions are no longer supported.

## Upgrading

To upgrade a project, update the module:

```bash
go get github.com/orbelhq/go-framework@v1.0.0
```

Then read the matching section of the
[upgrade guide](https://github.com/orbelhq/go-framework/blob/1.x/UPGRADE.md) and run `orbel check`. From 0.12,
nothing else changes. Every change of every release is listed in the
[changelog](https://github.com/orbelhq/go-framework/blob/1.x/CHANGELOG.md).
