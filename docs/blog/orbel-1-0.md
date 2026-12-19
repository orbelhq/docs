---
lastUpdated: false
editLink: false
title: 'Orbel 1.0: stable'
description: Orbel 1.0 is the first stable version. Minor releases no longer break your code, and 1.x is supported until the end of 2028.
date: 2026-12-20T12:30:00Z
category: Release
sidebar: false
aside: false
---

# Orbel 1.0: stable

Orbel is built to design an API and try it the same day: write a contract or a few routes, and get
validation, storage, a documentation page and an OpenAPI document. Orbel 1.0 makes that stable.

## What stable means

- A minor version (`1.1`, `1.2`...) adds features and never breaks your code.
- A deprecated feature keeps working, with a notice, until the next major version.
- 1.x gets bug fixes until 2028-06-20 and security fixes until 2028-12-20.

See [Releases and upgrades](/php/1.x/releases).

## What is in 1.0

- Routes in files per version, with rules that validate, filter and sort.
- Resources in one line, stored in JSON or SQL, then turned into code when they need logic.
- `/docs` to read and try every route, and an OpenAPI document with the shapes of the responses.
- `orbel make:api` to start from a contract, and `orbel mcp` for AI agents.
- Sessions, rate limiting, CORS, caching, uploads and a health check.
- Capsule for Docker, with FrankenPHP, Postgres, MySQL and Redis.

Before this release, the code was checked for security: OWASP API risks, static taint analysis in the
CI, dependency audits, and uploads that never keep a runnable extension.

## Upgrade

Update `orbel/framework`, `orbel/php` and `orbel/capsule` to `^1.0` together. Nothing else changes
from 0.7.
