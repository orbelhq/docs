---
title: Read a project
description: Where each file of an Orbel project in Go lives, and why.
---

# Read a project

Each file has one place and one name. You find it without searching, and so does an AI agent.

## The files

The first level shows the business. Here is one domain of a shop, the orders:

```text
go.mod
cmd/api/                     main.go    connects the domains
migrations/                  the tables
internal/order/              order.go  product.go  events.go
                             repository.go  order_test.go
  orderapp/                  place.go  cancel.go  gateway.go
                             queries.go  view.go
  ordersql/                  repository.go  queries.go
                             product_gateway.go
  orderentrypoints/          routes.go
```

## The four layers

Inside a domain, the files are sorted by what they know:

| What it holds | Where |
| --- | --- |
| The business | `order` |
| What a user can do or see | `orderapp` |
| The database | `ordersql` |
| Another service | A package of its own, such as `receiptclient` |
| The routes, the listeners and the schedules | `orderentrypoints` |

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

Go shows its links in the code, so a project lists its domains itself:

```go
// cmd/api/main.go
func main() {
	kernel.Run(connect)
}

// connect gives each domain what it needs.
func connect(k *kernel.Kernel) {
	teamOnly := userapp.TeamOnly{Users: usersql.Repository{DB: k.DB}}

	orders := ordersql.Repository{DB: k.DB}
	products := ordersql.ProductGateway{Reads: k.Reads}
	orderentrypoints.Routes(k.Router, orders, products, ordersql.Queries{Reads: k.Reads}, teamOnly)

	receipts := receiptsql.Repository{DB: k.DB}
	receiptentrypoints.Listeners(k.Listeners, receipts, receiptclient.ReceiptGateway{Client: k.Client})
	receiptentrypoints.Schedules(k.Schedules, receipts, receiptsql.Queries{Reads: k.Reads})
}
```
