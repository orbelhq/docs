# Configuration

## The `.env` file

Values that change between machines live in `.env`, copied from `.env.example` when the project is
created. Never commit `.env`.

```dotenv
APP_NAME="Orbel API"
APP_ENV=local
APP_DEBUG=true
```

| Key | Used by | Default |
| --- | --- | --- |
| `APP_NAME`, `APP_ENV`, `APP_DEBUG` | `config/app.php` | `Orbel API`, `production`, `false` |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | [Database](./database) | `sqlite` |
| `SESSION_LIFETIME` | [Sessions](./sessions), in seconds | `7200` |
| `STORAGE_DRIVER`, `STORAGE_PATH` | Where [resources and repositories](./repositories) keep their rows (`json` or `database`), and the data and cache folder | `json`, `storage` |
| `LOG_LEVEL` | [Logging](./logging): the lowest level written | `debug` |
| `PHP_VERSION` | The Docker image | `8.4` |

## Config files

Each file of `config/` returns an array and receives `$env`:

```php
// config/app.php
return [
    'name' => $env->get('APP_NAME', 'Orbel API'),
    'env' => $env->get('APP_ENV', 'production'),
    'debug' => $env->bool('APP_DEBUG'),
];
```

A class asks for `Orbel\Config\Config` and reads a key with dots: `$config->string('app.name')`,
`$config->bool('app.debug')`, `$config->get('mail.from')`. `Orbel\Config\Env` reads `.env` directly with
`get()`, `bool()` and `int()`.

With `app.debug` set to `true`, an unexpected error shows its message in the response. Debug only works
when `app.env` is not `production`: a prototype put online with `APP_ENV=production` never shows its errors,
even with `APP_DEBUG=true` left in `.env`.
