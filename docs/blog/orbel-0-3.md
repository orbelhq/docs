---
lastUpdated: false
editLink: false
title: 'Orbel 0.3: your API, as MCP tools'
description: An MCP server for the agents that write your project, routes exposed as tools with one method, and the make commands.
date: 2026-12-19T12:00:00Z
category: Release
sidebar: false
aside: false
---

# Orbel 0.3: your API, as MCP tools

Orbel 0.3 makes the framework speak MCP, the protocol AI agents use to call tools, in both directions.

## A development server for your agent

`orbel mcp` starts an MCP server on stdio. An agent that writes your project calls three tools: `list-routes`, `openapi` and `run-check`. They return what `orbel routes`, `orbel openapi` and `orbel check` print with `--json`. A new project declares the server in `.mcp.json`, so the agent finds it on its own.

## Your API as MCP tools

Add `->mcp()` to a route and it becomes a tool of the endpoint `POST /mcp`:

```php
$router->get('/products/{id}', [ProductController::class, 'show'])
    ->mcp();
```

The tool takes the path parameters and the fields of the rules, runs the route with its middleware and validation, and returns its response. `GET` routes are marked read-only. A resource exposes some of its actions with `$router->resource('/orders', Order::class)->mcp(['index', 'show'])`.

## Make commands

`orbel make:controller`, `make:middleware`, `make:command` and `make:test` create one class at its place, ready for `orbel check`. A project lists its own commands in its `composer.json`, under `extra.orbel.commands`.

## Upgrade

Require `orbel/framework` `^0.3` and `orbel/capsule` `^0.3`. The [upgrade guide](/php/1.x/releases) lists the changes.
