---
title: The command line
description: The words of the `orbel` command, the same in the five languages.
---

# The command line

You install `orbel` once, and it drives the projects of the five languages with the same words.

## Start a project

```bash
orbel new shop --language kotlin
cd shop
orbel start
```

There is no database to install: the data goes into an SQLite file. To use the same database
as your server, with Docker on your machine, `orbel docker add postgresql` prepares PostgreSQL and shows the line to change
in `.env`. `orbel start` then runs it with your API. MySQL works the same way.

## Every day

| Command | What it does |
| --- | --- |
| `orbel start` | Runs the API and the background work on your machine |
| `orbel make` | Writes a domain, an action, a reading, an event or a rule, with its files in place |
| `orbel routes` | Shows each address, who may call it, its limits, and what your business refuses |
| `orbel run` | Runs one action of your project, such as `orbel run ShipOrder orderId=…` |
| `orbel jobs` | Shows the background work |
| `orbel test` | Runs the tests |
| `orbel check` | Checks everything, tests included |
| `orbel approve` | Shows which addresses have opened, closed or changed since the last release, and waits for your yes |
| `orbel update` | Updates Orbel in your project |

## Add a rule

```bash
orbel make rule "A shipped order cannot be cancelled." --domain Orders --code order_already_shipped
```

It adds the refusal and two tests that fail. [Write the rule](./write-a-rule.md), and they pass.

## Add a part of Orbel

A project starts small. `orbel add` turns on what you need, with its table when it has one:

```bash
orbel add auth
orbel add cache
orbel add jobs
```

`auth` brings the people who sign in, `cache` keeps an answer for a while, and `jobs` prepares the background
work.

## On a server

The server has no `orbel`. The program of your project knows its own words: `migrate` updates the database, `serve` answers
the requests and `worker` does the background work.
