---
title: Read a project
description: Where each file of an Orbel project in Go lives, and why.
---

# Read a project

Each file has one place and one name. You find it without searching, and so does an AI agent.

## The files

The first level shows the business. This shop has one domain, the orders:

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
  orderhttp/                 routes.go
```

## The four layers

Inside a domain, the files are sorted by what they know:

| What it holds | Where |
| --- | --- |
| The business | `order` |
| What a user can do or see | `orderapp` |
| The database and the other services | `ordersql` |
| The routes, the listeners and the schedules | `orderhttp` |

The business knows nothing of the web or of the database. It is what stays true for the company, even without a computer.
A layer that you do not need is not created.

## Two domains

A domain never opens the files of another. It has three ways to talk to it:

| It needs to | It does |
| --- | --- |
| Show data of both | A reader joins the two tables |
| Know something before it decides | An action asks through a `Gateway` of its own domain |
| React to what happened | A [listener](./events.md) runs an action |

## Connect the domains

Go shows its links in the code, so a project lists its domains itself:

```go
// cmd/api/main.go
// Command api runs the shop.
package main

import (
	"example.com/shop/internal/order/orderhttp"
	"example.com/shop/internal/order/ordersql"
	"example.com/shop/internal/receipt/receiptclient"
	"example.com/shop/internal/receipt/receipthttp"
	"example.com/shop/internal/receipt/receiptsql"
	"example.com/shop/kernel"
)

func main() {
	kernel.Run(func(k *kernel.Kernel) {
		orders := ordersql.Repository{DB: k.DB}
		orderhttp.Routes(k.Router, orders, ordersql.ProductGateway{Reads: k.Reads}, ordersql.Queries{Reads: k.Reads})

		receipts := receiptsql.Repository{DB: k.DB}
		receipthttp.Listeners(k.Listeners, receipts, receiptclient.ReceiptGateway{Client: k.Client})
		receipthttp.Schedules(k.Schedules, receipts, receiptsql.Queries{Reads: k.Reads})
	})
}
```
