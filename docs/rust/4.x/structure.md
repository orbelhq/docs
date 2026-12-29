---
title: Read a project
description: Where each file of an Orbel project in Rust lives, and why.
---

# Read a project

Each file has one place and one name. You find it without searching, and so does an AI agent.

## The files

The first level shows the business. Here is one domain of a shop, the orders:

```text
Cargo.toml
migrations/                  the tables
src/main.rs                  starts the program
src/lib.rs                   lists the domains
src/orders.rs                connects the domain
src/orders/
  domain/                    order.rs  event.rs  repository.rs
  application/               place_order.rs  cancel_order.rs
                             gateway.rs  queries.rs  order_view.rs
  infrastructure/            sql_order_repository.rs
                             sql_order_queries.rs
                             sql_product_gateway.rs
  entry_points/              routes.rs
```

## The four layers

Inside a domain, the files are sorted by what they know:

| What it holds | Where |
| --- | --- |
| The business | `domain/` |
| What a user can do or see | `application/` |
| The database and the other services | `infrastructure/` |
| The routes, the listeners and the schedules | `entry_points/` |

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

Rust shows its links in the code, so a project lists its domains itself:

```rust
// src/orders.rs
pub mod application;
pub mod domain;
pub mod entry_points;
pub mod infrastructure;

use kernel::App;

use crate::users::{application::TeamOnly, infrastructure::SqlUserRepository};
use infrastructure::{SqlOrderQueries, SqlOrderRepository, SqlProductGateway};

pub fn connect(app: &mut App) {
    let orders = SqlOrderRepository(app.database());
    let products = SqlProductGateway(app.reads());
    let queries = SqlOrderQueries(app.reads());

    let team_only = TeamOnly(SqlUserRepository(app.database()));

    entry_points::routes::routes(app.router(), &orders, &products, &queries, team_only);
}
```
