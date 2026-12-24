# Your first endpoint

## Introduction

An endpoint in Orbel is made of a route, a method of a controller and a test. This page walks you through
adding a `products` domain to a new project, with its five endpoints, then a sixth one that applies a business rule.
Along the way, you will see what Orbel does for you at each step.

## Creating the domain

The `make resource` command writes a whole domain from the fields of its model. Each field is a name and a type:

```bash
orbel make resource Product name:string price:number published:boolean
orbel migrate
```

A field is a `string`, an `email`, a `url`, a `uuid`, a `date`, a `datetime`, an `integer`, a `number` or a `boolean`.
The first command writes the folder `src/products`, with one file per role:

| File | Role |
| --- | --- |
| `product.routes.ts` | The list of the endpoints |
| `product.controller.ts` | What answers each endpoint |
| `product.params.ts` | What a client sends, with its rules |
| `product.response.ts` | The JSON of a product: the public contract of the API |
| `product.service.ts` | The use cases: list, find, create, update, delete |
| `product.ts` | The model: what is stored |

It also writes the migration of the table, `database/migrations/0001_create_products.sql`, which `orbel migrate`
applies, and the tests, `tests/feature/products.test.ts`, and it adds the domain to the last version of the
API, in `bootstrap/routes.ts`:

```ts
const v1: readonly Routes[] = [productsRoutes];
```

Start the API again with `orbel serve`. The five endpoints answer under `/v1/products`:

```bash
curl -X POST http://localhost:8000/v1/products \
  -H 'Content-Type: application/json' \
  -d '{"name": "Lamp", "price": 49.9, "published": false}'
```

```json
{"data": {"id": 1, "name": "Lamp", "price": 49.9, "published": false}}
```

## Reading the code

### The input

`CreateProductParams` lists the fields that a client sends, each with its rules. The command cannot guess the bounds of
a price, so add them:

```ts
/** What a request that creates a product must give. */
export const CreateProductParams = z.object({
  name: z.string().min(1).max(255),
  price: z.number().min(0).max(100_000),
  published: z.boolean(),
});
```

`UpdateProductParams`, below it, is `CreateProductParams.partial()`: the same rules, on the fields that a change sends.

### The controller

Each method of the controller answers one endpoint, and calls one method of the service:

```ts
/** Shows a product. */
readonly show = ({ params }: Context<{ params: ById }>): Promise<Product> => this.#service.find(params.id);

/** Creates a product, and answers 201 with its location. */
readonly create = async ({ body }: Context<{ body: CreateProductParams }>): Promise<Created<Product>> =>
  created(await this.#service.create(body));
```

Short as it is, this controller already handles every case of the two endpoints:

- The `{id:int}` segment reaches `show` as a `number`, in `params.id`.
- An invalid body never reaches `create`: the client receives a `422` that lists every wrong field.
- `body` holds only the fields that its schema declares, so an unexpected field never reaches the storage.
- `created` answers `201` with the `Location` of the new product.
- The answer is wrapped in `{"data": ...}`, with the fields of `ProductResponse` alone, and a product that does not
  exist becomes a `404` problem details response.

## Adding an endpoint

A product is published once. That rule belongs to the model. It gives what changes, or refuses:

```ts
// src/products/product.ts
import { RefusedError } from '@orbel/framework/domain';

/** What changes in a product that is published. A product is published once. */
export function published(product: Product): Pick<Product, 'published'> {
  if (product.published) {
    throw new RefusedError('The product is already published.');
  }

  return { published: true };
}
```

The service applies the rule to the stored row, in one step:

```ts
// src/products/product.service.ts

/** Publishes a product. */
publish(id: number): Promise<Product> {
  return this.#table.change(id, published);
}
```

The controller answers the product:

```ts
// src/products/product.controller.ts

/** Publishes a product, once: the second time answers 409. */
readonly publish = ({ params }: Context<{ params: ById }>): Promise<Product> => this.#service.publish(params.id);
```

And the route joins the list of `src/products/product.routes.ts`:

```ts
route
  .post('/products/{id:int}/publish')
  .summary('Publish a product')
  .returns(ProductResponse)
  .handle(products.publish),
```

The first `POST /v1/products/1/publish` answers `200` with the product, the second one `409` with the message of the
rule. [Models and tables](./tables#business-rules) says more about `change`.

## Testing the endpoint

`make resource` wrote the tests of the first five endpoints. Its helper `apiWithOne` gives an API where one product was
created. Add a test for your endpoint to `tests/feature/products.test.ts`:

```ts
test('a product is published once', async () => {
  const calls = await testClient(api);

  await calls.post(path, { name: 'Lamp', price: 49.9, published: false });

  const once = await calls.post(`${path}/1/publish`, undefined);
  const twice = await calls.post(`${path}/1/publish`, undefined);

  assert.deepEqual([once.status, twice.status], [200, 409]);
});
```

Then run the checks of the project:

```bash
orbel check
```

When the command passes, your endpoint is done.
