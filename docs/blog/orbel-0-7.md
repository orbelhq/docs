---
lastUpdated: false
editLink: false
title: 'Orbel 0.7: design the API, then try it in the browser'
description: Filters and sorting on lists, new validation rules, file uploads, a /docs page to try every route, response schemas in OpenAPI and make:api.
date: 2026-12-19T22:15:00Z
category: Release
sidebar: false
aside: false
---

# Orbel 0.7: design the API, then try it in the browser

Orbel 0.7 adds what a prototype needs before it is shown: lists you can filter, rules that catch bad
input, files, and a page where anyone can try the API.

## Filter and sort lists

A list takes its filters and its sort from the query string:

```http
GET /v1/products?price=35&sort=-id
```

Give the route the fields it accepts, and `$router->resource()` does it for you.
See [Responses](/php/1.x/responses#filtering-and-sorting).

## New rules

`url`, `date`, `uuid` and `unique:users` join the rules, with `file` and `image` for uploads:

```php
'email' => 'required|email|unique:users',
'avatar' => 'image|max:2048',
```

See [Validation](/php/1.x/validation).

## File uploads

A route reads `multipart/form-data` with the same rules, and `Storage::upload()` keeps the file under a
random name. See [Uploads](/php/1.x/uploads).

## Try every route at /docs

In debug, `/docs` lists the routes with their fields and lets you send a request, with a token and a
file if needed. The OpenAPI document now describes the responses too, with an example.
See [OpenAPI](/php/1.x/openapi).

## Design first

Write the OpenAPI document first, then run `orbel make:api openapi.json`: each resource becomes a
domain under `src/` and its routes. See [OpenAPI](/php/1.x/openapi#design-first).

## Upgrade

Update `orbel/framework`, `orbel/php` and `orbel/capsule` to `^0.7` together. Only a custom storage
table changes; see the [upgrade guide](https://github.com/orbelhq/php-framework/blob/1.x/UPGRADE.md).
