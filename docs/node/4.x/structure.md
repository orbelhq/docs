---
title: Read a project
description: Where each file of an Orbel project in Node.js lives, and why.
---

# Read a project

Each file has one place and one name. You find it without searching, and so does an AI agent.

## The files

The first level shows the business. Here is one domain of a shop, the orders:

```text
package.json
migrations/                  the tables
src/main.ts                  starts the program
src/connect.ts               connects the domains
src/orders/
  domain/                    order.ts  order-event.ts
                             order-error.ts  order-repository.ts
  application/               place-order.ts  cancel-order.ts
                             product-gateway.ts  order-queries.ts
                             order-view.ts
  infrastructure/            sql-order-repository.ts
                             sql-order-queries.ts
                             sql-product-gateway.ts
  entry-points/              order-routes.ts
test/orders/domain/          order.test.ts
```

## The four layers

Inside a domain, the files are sorted by what they know:

| What it holds | Where |
| --- | --- |
| The business | `domain/` |
| What a user can do or see | `application/` |
| The database and the other services | `infrastructure/` |
| The routes, the listeners and the schedules | `entry-points/` |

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

## Connect the domains

Node.js shows its links in the code, so a project lists its domains itself:

```ts
// src/connect.ts
export function connect({ database, reads, client, route, listen, schedule }: Kernel): void {
  const teamOnly = new TeamOnly(new SqlUserRepository(database));
  const products = new SqlProductGateway(reads);
  orderRoutes(route, new SqlOrderRepository(database), products, new SqlOrderQueries(reads), teamOnly);

  const receipts = new SqlReceiptRepository(database);
  receiptListeners(listen, receipts, new HttpReceiptGateway(client));
  receiptSchedules(schedule, receipts, new SqlReceiptQueries(reads));
}
```
