---
lastUpdated: false
editLink: false
title: Orbel 0.1
description: Versioned routing, validation, RFC 9457 errors, worker mode, and one command to check it all.
date: 2026-12-18T08:00:00Z
category: Release
sidebar: false
aside: false
---

# Orbel 0.1

The first release of Orbel, a lightweight, API-first framework for PHP 8.2 and up.

- **Versioned routing.** One file per version, `routes/v1.php`, with typed parameters, and the `Deprecation` and `Sunset` headers for a version you retire.
- **Validation on the route.** A wrong request gets a 422 that lists every field in error.
- **Consistent JSON.** Every success in a `{"data": ...}` envelope, every error as `application/problem+json` (RFC 9457).
- **Worker mode.** FrankenPHP by default, with no global state.
- **Strict from the first commit.** `orbel check` runs the code style, PHPStan at the maximum level and the tests, in the CI as on your machine.

Start with the [installation](/php/0.x/installation).
