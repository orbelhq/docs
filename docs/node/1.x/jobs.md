# Background jobs

## Introduction

A job is work that a request leaves for later, such as sending an email. The request answers at once, and a worker,
which is another process, runs the job. The jobs are stored in your database, so there is no other server to install.

A job is stored in the same transaction as the row that needs it: both are kept, or none.

## Creating the tables

The jobs need tables of their own. Write their migration once, then apply it:

```bash
orbel make migration jobs
orbel migrate
```

## Writing a job

### Declaring the job

A job is a name and the schema of its payload, in a file of its domain:

```ts
// src/orders/receipt.job.ts
import { job } from '@orbel/framework/jobs';
import { z } from 'zod';

export const receiptJob = job('orders.send_receipt', z.object({ number: z.int() }));
```

The payload is an object that JSON can hold, of 65,535 bytes at most. Give an id rather than a whole row, and put no
secret in it: the row of the job keeps it as it is.

### Enqueuing the job

The service receives what enqueues the job, a `Jobs<typeof receiptJob>`, as it receives the storage. It enqueues in the
transaction that writes the row:

```ts
await this.#storage.transaction(async () => {
  const order = await this.#orders.create(params);

  await this.#jobs.enqueue('orders.send_receipt', { number: order.id }, { key: `order:${String(order.id)}` });
});
```

The routes of the domain build the service with both:

```ts
const orders = new OrderService(app.storage, app.queue(receiptJob));
```

`enqueue` gives the `id` of the job, its `state`, and whether it was `created`. A payload that does not follow its
schema is a fault of the code: it is refused before any write, and the request answers `500`.

### Handling the job

The handlers of a domain are in one file. Each one calls the service, never the storage:

```ts
// src/orders/order.jobs.ts
export function orderJobs(app: App): JobList {
  const orders = new OrderService(app.storage, app.queue(receiptJob));

  return [receiptJob.handle(({ number }, { id }) => orders.sendReceipt(number, id))];
}
```

`bootstrap/routes.ts` lists it beside the routes:

```ts
export function api(config: Config): App {
  return createApp(config)
    .jobs(orderJobs)
    .version(1, ...v1);
}
```

A job has one handler. The API does not start when a service enqueues a job that has none, or that has two.

In a domain [in layers](./layers), both files are in `infrastructure/`. The use case knows a port of `domain/`, such as
`Receipts`, whose adapter enqueues, and the handler calls a use case.

## Running a worker

The `jobs work` command runs the jobs, one at a time:

```bash
orbel jobs work
```

Without a worker, the jobs wait in their table. Start several to go faster: each job goes to one of them. On SQLite, the
workers and the API run on the same machine.

With Docker, the `compose.yaml` of a new project has a service `worker`. Turn it on in `.env`:

```ini
COMPOSE_PROFILES=jobs
```

On a `SIGTERM`, a worker takes no other job, and gives the one in progress `SHUTDOWN_TIMEOUT` seconds to end.

## Running a job once

> [!WARNING]
> A job may run twice, when a process stops right after the work. Write each handler so that a second run does no harm.

When the job calls another API, give it the `id` of the job, which is the same at each run, as its idempotency key. When
the effect is in your database, end the job in the same transaction, with `job.complete`:

```ts
receiptJob.handle(async ({ number }, job) => {
  await orders.sendReceipt(number, job.id);
  await job.complete(() => orders.markReceiptSent(number));
});
```

Call the other APIs before `job.complete`, never inside, where they would hold the locks of the database. Call it once
in a run, and out of any transaction, as it opens its own.

## Options of a job

The third argument of `enqueue` says when and how the job runs:

| Option | What it says | By default |
| --- | --- | --- |
| `at` | When the job may start, a `Date` | Now |
| `key` | One job for each key of a name | None |
| `priority` | `high`, `normal` or `low` | `normal` |
| `maxAttempts` | How many times the job is tried | `JOB_MAX_ATTEMPTS`, 10 |
| `retryWait` | The seconds before the second attempt, 1 to 3600 | 30 |
| `lease` | The seconds that a run may last before another worker takes the job | `JOB_LEASE`, 300 |
| `expiresAt` | When the job is of no use any more, a `Date` after `at` | Never |

### Running a job later

`enqueueAt` is the short way to give a time:

```ts
await this.#jobs.enqueueAt('orders.send_reminder', { number: order.id }, tomorrow);
```

### One job for each key

With a `key` that is taken, `enqueue` changes nothing and gives the job that has it, with `created: false`. A key is
taken for as long as its job is kept. It also names a job that did not start yet, to cancel it or to move it:

```ts
await this.#jobs.cancel('orders.send_reminder', key);
await this.#jobs.reschedule('orders.send_reminder', key, nextWeek);
```

They answer `cancelled` or `rescheduled`, or else why not: `running`, `failed` or `not_found`, and `expires_first` for a
time that is not before `expiresAt`.

## When a job fails

A handler that throws is tried again after 30 seconds, then 1 minute, 2 minutes, up to one hour. After its last attempt,
the job stays in the table as `failed`, with the message of its error. Three commands help you there:

| Command | What it does |
| --- | --- |
| `orbel jobs status` | Counts the jobs, says how long the oldest late one has waited, and lists the workers, the regular jobs and the errors |
| `orbel jobs retry <id>` | Runs a failed job again, with all of its attempts |
| `orbel jobs delete <id>` | Deletes a failed job, whose key is then free |

A wait that grows says that the workers are stopped, or too few. With `--json`, `oldest_late_ms` holds it, for the tool
that watches your servers.

A worker holds a job for its `lease`. After a crash, another worker runs the job again at the end of the lease. A job
that lasts longer than its lease may run twice at once, so give a long job a longer one.

## Regular jobs

A job may run at set times, such as each night. Its payload is a `ScheduledRun`, which holds the time planned:

```ts
// src/orders/cancel-unpaid.job.ts
import { job, ScheduledRun } from '@orbel/framework/jobs';

export const cancelUnpaidJob = job('orders.cancel_unpaid', ScheduledRun);
```

Its schedule stands beside its handler:

```ts
// src/orders/order.jobs.ts
return [
  cancelUnpaidJob.handle(({ scheduled_at: time }) => orders.cancelUnpaid(new Date(time))),
  schedule(cancelUnpaidJob, '0 3 * * *', { timeZone: 'Europe/Paris' }),
];
```

The expression has the five fields of cron: minute, hour, day of the month, month and day of the week.

| Expression | When the job runs |
| --- | --- |
| `*/10 * * * *` | Every 10 minutes |
| `0 3 * * *` | Each day at 3:00 |
| `30 8-18 * * 1-5` | At half past each hour from 8:30 to 18:30, Monday to Friday |
| `0 0 1,15 * *` | The 1st and the 15th of each month, at midnight |

The worker records each run once, however many workers there are. When none was running at the time planned, the job
runs one time as soon as one is back: `{ missed: 'skip' }` waits for the next time instead. The other options are
`timeZone`, `UTC` by default, and `priority`, `maxAttempts`, `retryWait` and `lease` of the job.

To remove a schedule, delete its line, and its row in a migration:

```sql
DELETE FROM orbel_job_schedules WHERE name = 'orders.cancel_unpaid';
```

## Changing a job in production

During a deployment, the workers of two releases run at once. A worker takes only the jobs that have a handler in its
code, and leaves the others to a worker of the other release. So a new job needs no care, and two changes need some:

- **Removing or renaming a job**: first deploy a release that no longer enqueues it and keeps its handler. Remove the
  handler in a later one, once no job waits. A job without a handler waits without end, and `orbel jobs status` lists
  its name as `undeclared`.
- **Changing the payload**: take both forms in the new schema, such as with an optional field, when the old handler can
  read what the new code enqueues. Otherwise, give the job a new name.

## Testing jobs

In a [test](./testing), `runJobs` runs the jobs that are due, without a worker, and gives how many. It throws when one
fails:

```ts
import { runJobs, testClient } from '@orbel/framework/testing';

const calls = await testClient(api);

await calls.post('/v1/orders', order);
assert.equal(await runJobs(calls.app), 1);
```

For a regular job, enqueue it yourself with the time that you want:

```ts
await calls.app.queue(cancelUnpaidJob).enqueue('orders.cancel_unpaid', { scheduled_at: Date.now() });
assert.equal(await runJobs(calls.app), 1);
```
