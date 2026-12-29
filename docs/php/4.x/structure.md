---
title: Read a project
description: Where each file of an Orbel project in PHP lives, and why.
---

# Read a project

Each file has one place and one name. You find it without searching, and so does an AI agent.

## The files

The first level shows the business. Here is one domain of a shop, the orders:

```text
composer.json
public/index.php             receives the requests
migrations/                  the tables, one SQL file per change
src/Orders/
  Domain/                    Order.php  OrderId.php  OrderLine.php
                             OrderStatus.php  OrderRepository.php
    Errors/                  OrderAlreadyShipped.php  OrderEmpty.php
    Events/                  OrderPlaced.php
  Application/               PlaceOrder.php  PlaceOrderInput.php
                             CancelOrder.php  ShipOrder.php
                             ProductGateway.php
                             OrderQueries.php  OrderView.php
  Infrastructure/            SqlOrderRepository.php
                             SqlOrderQueries.php
                             SqlProductGateway.php
  EntryPoints/               OrderRoutes.php
tests/Orders/Domain/         OrderTest.php
```

## The four layers

Inside a domain, the files are sorted by what they know:

| What it holds | Where |
| --- | --- |
| The business | `Domain/` |
| What a user can do or see | `Application/` |
| The database and the other services | `Infrastructure/` |
| The routes, the listeners and the schedules | `EntryPoints/` |

The business knows nothing of the web or of the database. It is what stays true for the company, even without a computer.
A layer that you do not need is not created.

## Two domains

A domain never opens the files of another, except to name one of its [guards](./routes.md) on a route. It has three ways to
talk to it:

| It needs to | It does |
| --- | --- |
| Show data of both | A reader joins the two tables |
| Know something before it decides | An action asks through a `Gateway` of its own domain |
| React to what happened | A [listener](./events.md) runs an action |

## Nothing to connect

There is no list of domains and no file to register a class. Orbel reads `src/` when it starts.
