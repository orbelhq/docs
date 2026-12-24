# Versioning

## Introduction

Once clients depend on your API, an endpoint can no longer change its contract. Orbel lets you publish a new
version next to the old one instead: `bootstrap/routes.ts` lists the domains of each version, served under its own
prefix.

```ts
const v1: readonly Routes[] = [usersRoutes, productsRoutes];
const v2: readonly Routes[] = [usersRoutesV2, productsRoutes];

return createApp(config)
  .version(1, ...v1)
  .version(2, ...v2);
```

Adding a route or a field to a response breaks no client, so it needs no new version. Removing or renaming a field,
requiring a new one and answering another status do.

## Starting a new version

The `version new` command starts the next version. In `bootstrap/routes.ts`, it adds a list with the domains of
the last version:

```bash
orbel version new
```

`/v2` then answers next to `/v1`, which stays untouched. Remove the domains that the new version drops. For a domain
that changes, write what differs beside the first version. Here, version 2 says `status` in place of `active`:

```ts
// src/users/user.response.ts

/** The JSON of a user in version 2, which says `status` in place of `active`. */
export const UserResponseV2 = z.object({
  id: z.int(),
  email: z.string(),
  name: z.string(),
  status: z.enum(['active', 'inactive']),
});

export type UserResponseV2 = z.infer<typeof UserResponseV2>;

/** What version 2 shows of a user. */
export function shownV2({ active, ...user }: User): UserResponseV2 {
  return { ...user, status: active ? 'active' : 'inactive' };
}
```

The controller answers it with a method of its own:

```ts
// src/users/user.controller.ts

/** Shows a user in version 2. */
readonly showV2 = async ({ params }: Context<{ params: ById }>): Promise<UserResponseV2> =>
  shownV2(await this.#service.find(params.id));
```

And the routes of the domain have a second function:

```ts
// src/users/user.routes.ts

/** The routes of the users in version 2. */
export function usersRoutesV2(app: App): RouteList {
  const users = new UserController(new UserService(app.storage));

  return [route.get('/users/{id:int}').summary('Show a user').returns(UserResponseV2).handle(users.showV2)];
}
```

List `usersRoutesV2` in the second version, in place of `usersRoutes`. The service, the model and the table
stay shared.

## The `Accept-Version` header

A client may also call a path without its prefix and choose the version with the `Accept-Version` header:

```bash
# served by /v1/users/1
curl http://localhost:8000/users/1 -H 'Accept-Version: 1'
```

## Deprecating a version

When a version is about to go away, announce it with the `version deprecate` command:

```bash
orbel version deprecate --sunset=2027-07-01 1
```

The command adds a call to `bootstrap/routes.ts`, with the day of today and the day the version stops answering:

```ts
.deprecate(1, { since: new Date('2026-12-23'), sunset: new Date('2027-07-01') })
```

Every response of a route of `/v1` then carries the `Deprecation` header (RFC 9745) and the `Sunset` header (RFC 8594),
so clients see the dates before the version goes away. To tell them what to do, add the `link` of the page that explains
the change:

```ts
.deprecate(1, {
  since: new Date('2026-12-23'),
  sunset: new Date('2027-07-01'),
  link: 'https://example.com/changes/v2',
})
```

The responses then carry it in a `Link` header. The headers are an announcement: on the last day, remove the list of
the version yourself.
