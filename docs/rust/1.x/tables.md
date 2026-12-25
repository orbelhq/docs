# Models and tables

## Introduction

A model is a struct that holds the fields of a record and the rules that it keeps by itself. A table reads and
writes those models in the SQL table of the same name. The table stays inside the service of its domain: the handlers
and the other domains call the service, and never see the storage.

## Defining models

A model has an `id` and a field per column. It derives `sqlx::FromRow`, which reads a row, and implements `Model`, which
names the table and gives the value of each column:

```rust
use orbel::{Model, Values};

/// What is stored of a user. The API shows it as a `UserResponse`, its public contract.
#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct User {
    pub(crate) id: i64,
    pub(crate) email: String,
    pub(crate) name: String,
    pub(crate) active: bool,
}

impl Model for User {
    type Id = i64;

    const TABLE: &'static str = "users";
    const COLUMNS: &'static [&'static str] = &["email", "name", "active"];

    fn id(&self) -> &i64 {
        &self.id
    }

    fn values(&self) -> Values {
        vec![("email", self.email.clone().into()), ("name", self.name.clone().into()), ("active", self.active.into())]
    }
}
```

`COLUMNS` and `values` leave the `id` out. When you add a field to a model, add its column to both. A column that accepts
`NULL` is an `Option`, and a moment is an `orbel::DateTime`.

### Naming the columns

`COLUMNS` names the columns that the table reads. A [migration](./database#migrating-while-the-api-runs) can then add a
column, or remove one that the model does not name, while the API runs.

It is optional, and `make resource` writes it. A model without it reads every column: such a migration then makes some
requests of the running API fail, once for each open connection. Add it to the models of a project older than 1.5.

## Opening a table

The service of a domain receives the storage, and opens the table of its model:

```rust
use orbel::{Storage, StoreError, Table};

/// Reads and changes the users. Every other domain goes through it.
#[derive(Debug, Clone)]
pub(crate) struct UserService {
    table: Table<User>,
}

impl UserService {
    pub(crate) fn new(storage: &Storage) -> Self {
        Self { table: Table::new(storage) }
    }

    pub(crate) async fn find(&self, id: i64) -> Result<User, StoreError> {
        self.table.find(id).await
    }
}
```

A [migration](./database#migrations) creates the table that `TABLE` names.

## Reading and writing

Each method is async, and gives a `Result`:

| Method | What it does |
| --- | --- |
| `find(id)` | Gives the model, or the error of a `404` |
| `select().filter("email", Some(email)).first()` | Gives the first model with this value, or `None` |
| `find_many(ids)` | Gives the models of these ids, in a `HashMap` by id, in one read |
| `select().filter(...).sort_by(...).paginate(paging)` | Gives a [page](./responses#pagination) of models, filtered and sorted |
| `create(model)` | Stores a new row, and gives the model with its `id` |
| `change(id, rule)` | Reads the row, changes it and writes it, in one step |
| `delete(id, check)` | Removes the row |

An unknown id answers `404` with `No user has the id 7.`, so your code has no check to write. The `check` of a delete
serves [`If-Match`](./http#concurrent-changes-with-if-match): `Check::default()` accepts any row.

## Business rules

A rule on what is stored is a method of the model. It changes the model, or gives a `StoreError::refused`, which the
client receives as a `409`:

```rust
impl User {
    /// Makes the user inactive. A user is deactivated once: the API answers 409 to the second time.
    pub(crate) fn deactivate(&mut self) -> Result<(), StoreError> {
        if !self.active {
            return Err(StoreError::refused("The user is already deactivated."));
        }

        self.active = false;
        Ok(())
    }
}
```

The service applies it with `change`, which reads the row, runs the rule and writes the result in one step:

```rust
/// Deactivates the user in one step: of two requests at once, the second is refused.
pub(crate) async fn deactivate(&self, id: i64) -> Result<User, StoreError> {
    Ok(self.table.change(id, User::deactivate).await?)
}
```

The row is held between the read and the write. So when two requests arrive at once, the second one sees what the first
one stored, and is refused. Use `change` whenever a write depends on what is stored, such as a stock that must not go
below zero:

```rust
// src/products/product.rs

/// Takes a quantity out of the stock, which never goes below zero.
pub(crate) fn reserve(&mut self, quantity: i64) -> Result<(), StoreError> {
    if self.stock < quantity {
        return Err(StoreError::refused("The stock is too low."));
    }

    self.stock -= quantity;
    Ok(())
}
```

A rule with an argument is called in a closure:

```rust
// src/products/service.rs

/// Takes a quantity of the product out of its stock, in one step.
pub(crate) async fn reserve(&self, id: i64, quantity: i64) -> Result<Product, StoreError> {
    Ok(self.table.change(id, |product: &mut Product| product.reserve(quantity)).await?)
}
```

A rule that reads nothing but the model is [tested](./testing#testing-a-business-rule) without HTTP nor a database.

## Ids that the domain gives

By default, the database gives an integer to each new row. A model whose id is a text gives its own, such as a UUID that
exists before the row is stored. Its `Id` is a `String`:

```rust
impl Model for OrderRow {
    type Id = String;

    const TABLE: &'static str = "orders";
    const COLUMNS: &'static [&'static str] = &["customer", "lines", "status", "version"];

    fn id(&self) -> &String {
        &self.id
    }

    // ...
}
```

Its column is `id CHAR(36) PRIMARY KEY` in the migration, and `create` stores the id that the model has. Every method of
the table takes a `&str` for it.

## Unique fields

A field that only one row may have, such as `email` above, has a `UNIQUE` constraint in the migration. There is nothing
to add to the model:

```sql
email VARCHAR(254) NOT NULL UNIQUE
```

A value already taken then answers `422` with the name of the field. The constraint decides between two requests that
send the same value at the same moment: one passes, the other receives the same `422`.

## Related models

There is no relation to declare. An order belongs to a user through its `user_id`. The service of the orders lists those
of a user from its own table, with a [filter](./responses#filtering-and-sorting):

```rust
self.table.select().filter("user_id", Some(params.user_id)).sort_by(params.sort.as_deref()).paginate(paging).await
```

For the other side, it asks the service of the users, `users.find(order.user_id).await`.

### Avoiding one read per row

To show the users of a whole page of orders, read them all at once with `find_many`, instead of one read per order. The
table belongs to the users, so their service has a method that calls it:

```rust
// src/users/service.rs

/// The users of these ids, by id.
pub(crate) async fn find_many(&self, ids: Vec<i64>) -> Result<HashMap<i64, User>, StoreError> {
    self.table.find_many(ids).await
}
```

The orders then find each user by its id:

```rust
let buyers = users.find_many(orders.iter().map(|order| order.user_id).collect()).await?;

// the user of an order is buyers.get(&order.user_id)
```
