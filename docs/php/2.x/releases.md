# Releases and upgrades

## Versioning scheme

Orbel follows Semantic Versioning. The core (`orbel/framework`), the skeleton (`orbel/php`) and Capsule
(`orbel/capsule`) move together and share the same major number, so a 2.x project requires `orbel/framework` ^2.0.

| Change | Example | What it holds |
| --- | --- | --- |
| Patch | `2.0.1` | Bug and security fixes only |
| Minor | `2.1.0` | New features, never a break |
| Major | `3.0.0` | Breaking changes, once a year at most |

A feature is deprecated in a minor version, with an `E_USER_DEPRECATED` notice, and removed in the next major
version. Until then, it keeps working.

## Support policy

| Version | PHP | Bug fixes until | Security fixes until |
| --- | --- | --- | --- |
| 2.x | 8.4 or later | 2028-06-21 | 2028-12-21 |
| 1.x | 8.4 or later | 2028-06-20 | 2028-12-20 |

The 0.x versions are no longer supported.

## Upgrading

To upgrade a project, update the packages together. Capsule 1.3 works with both 1.x and 2.x:

```bash
composer require orbel/framework:^2.0
composer require --dev orbel/capsule:^1.3
```

Then read the matching section of the
[upgrade guide](https://github.com/orbelhq/php-framework/blob/2.x/UPGRADE.md) and run `orbel check`. Every change
of every release is listed in the
[changelog](https://github.com/orbelhq/php-framework/blob/2.x/CHANGELOG.md).

### Upgrading from 2.1

A 2.1 project keeps working on 2.2: its files `routes/v{n}.php` and those of `routes/v{n}/` are still loaded. 2.2 adds
`routes/api.php`, loaded after them, so move a file of that name elsewhere first. `make:resource` and `make:api` now
write the routes of a domain in its `Interface` layer and list the domain in `routes/api.php`. To move a domain that
you have, give its façade a `routes()` function that holds the routes of `routes/v1/users.php`, delete that file, and
list `Users::routes(...)` in `$v1`, as [Routing](./routing#the-route-files) shows. `orbel check` now holds the layers
of every domain, listed in the map of `phpstan.neon.dist` or not, and sees every class name that the code writes, such
as `new Invoice()`. List each module in the map: a module of the map may use the façade of a module that it does not
list, see [Directory structure](./structure#modules).

### Upgrading from 1.x

2.0 changes the public API. The main changes to make in a 1.x project:

- **Modules**: each domain of `src` gets a façade at its root and four layers: its controller and resource in
  `Interface/`, its service in `Application/`, its model in `Domain/` and its repository in `Infrastructure/`, and
  `phpstan.neon.dist` lists the modules, see [Directory structure](./structure#modules).
- **Models**: a model is marked `#[Model]` and declares its fields as properties, with no constructor; build one
  with `Model::make`, see [Models and repositories](./repositories#defining-models).
- **Database**: `select`, `first`, `find`, `all` and `paginate` return rows, and take no class.
- **Pagination**: `Paginated` holds `records` and `pages`, and its total moves to `$paginated->pages->total`.
- **Middleware**: `new Throttle($counter)->allowing(120, 60)` and `new Cors($origins, true)->withMaxAge(3600)`.
- **Errors**: `HttpException` takes the status and the detail; headers, extra members and the cause are chained.
- **Renamed arguments**: `Json::ok(body:)`, `Output::json(value:)`, `Validator::validate(input:)`,
  `Sessions::start(values:)` and `$session->values`.
- **Checks**: the `legacy` and `legacyModules` lists of `phpstan.neon.dist` are gone, so every function meets the
  limits.

The upgrade guide shows each change with the code before and after.
