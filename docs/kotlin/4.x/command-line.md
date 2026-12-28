---
title: The command line
description: The words of the `orbel` command, the same in the five languages.
---

# The command line

You install `orbel` once, and it drives the projects of the five languages with the same words.

## Start a project

```bash
orbel new shop kotlin
cd shop
orbel start
```

There is no database to install: the data goes into an SQLite file. PostgreSQL and MySQL take one line in `.env`.

## Every day

| Command | What it does |
| --- | --- |
| `orbel start` | Runs the API and the background work on your machine |
| `orbel make` | Writes a domain, an action, a reading, an event or a rule, with its files in place |
| `orbel routes` | Shows each address, and who may call it |
| `orbel jobs` | Shows the background work |
| `orbel test` | Runs the tests |
| `orbel check` | Checks everything before you publish |

## Add a rule

```bash
orbel make rule Orders "A shipped order cannot be cancelled." order_already_shipped
```

It adds the refusal and two tests that fail. [Write the rule](./write-a-rule.md), and they pass.

## On a server

The server has no `orbel`. The program of your project knows three words: `migrate` updates the database, `serve` answers the
requests and `worker` does the background work.
