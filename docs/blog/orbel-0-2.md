---
lastUpdated: false
editLink: false
title: 'Orbel 0.2: data, cache and sessions'
description: Resources in one line, raw SQL with migrations, a cache, Bearer sessions, rate limiting, CORS and OpenAPI.
date: 2026-12-18T16:00:00Z
category: Release
sidebar: false
aside: false
---

# Orbel 0.2: data, cache and sessions

Orbel 0.2 adds what an API needs once it stores data and serves real clients.

- **Resources in one line.** `$router->resource('/orders', Order::class)` gives the five endpoints of a model, stored in a JSON table, with pagination.
- **Database.** Raw SQL through `Orbel\Database\Database`, rows hydrated into readonly models, and `.sql` migrations applied by `orbel migrate`.
- **Cache.** A PSR-16 cache on files, emptied by `orbel cache:clear`.
- **Sessions.** Opaque Bearer tokens, stored hashed, and a middleware that requires a session.
- **Rate limiting and CORS.** 60 requests a minute per client by default, with the `RateLimit` headers, and CORS around the routing.
- **OpenAPI.** `orbel openapi` writes an OpenAPI 3.1 document built from your routes and rules.
- **Commands.** `orbel serve` and `orbel make:resource Product name:string price:float`.

Read the [guide](/php/1.x/resources) to start with resources.
