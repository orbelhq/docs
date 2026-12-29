---
title: Introduction
description: What Orbel for Go is, what you write, and what it does for you.
---

# Introduction

Orbel helps you build JSON APIs for production in Go. You write what your business allows and refuses. Orbel does the
rest: the requests, the checks, the database, the background work and the documentation.

## What you write

A project is cut by business: the orders, the products, the receipts. Each part holds its rules, once, in its code.

| You write | For example |
| --- | --- |
| A rule | A shipped order can no longer be cancelled |
| An action | Place an order, cancel it, ship it |
| A route | `POST /v1/orders` |
| A listener or a schedule | Write a receipt after each order |

## What Orbel does

Before your action runs, Orbel checks who calls, what they may do and what they send. Around it, it opens the transaction,
saves the changes and sends the events. After it, it answers, always in the same form.

## The Go way

Short packages, errors returned as values, small interfaces. Nothing is hidden: each function receives what it needs, and `cmd/api/main.go` connects the domains.

The code follows [Go Code Review Comments](https://go.dev/wiki/CodeReviewComments). The business and the answers of the API stay the same in the five languages.

## Where to go next

- [Read a project](./structure.md) shows where each file lives.
- [Write a rule](./write-a-rule.md) takes one sentence and follows it into the code.
- [Declare a route](./routes.md) opens it to the world.
