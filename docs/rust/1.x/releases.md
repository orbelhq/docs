# Releases and upgrades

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
| 1.x | 1.97 or later | 2028-06-23 | 2028-12-23 |

A minor version may require a newer Rust. The 0.x versions are no longer supported.

## Upgrading within 1.x

A project names the exact version of the three crates, so that the rules never change by surprise. Write the new one
after each `=` of `Cargo.toml`:

```toml
orbel = { version = "=1.0.0", features = ["docs"] }
orbel-check = "=1.0.0"
orbel-console = { version = "=1.0.0", features = ["mcp"] }
```

Then update them, and run `orbel check`:

```bash
cargo update -p orbel -p orbel-check -p orbel-console
```

## Upgrading from 0.x

The 0.x versions were previews. From `0.1.0-alpha.10`, there is nothing to change in the code. For an older one, the
[upgrade guide](https://github.com/orbelhq/rust-framework/blob/1.x/UPGRADE.md) lists the changes of each version. Every
change of every release is in the [changelog](https://github.com/orbelhq/rust-framework/blob/1.x/CHANGELOG.md).
