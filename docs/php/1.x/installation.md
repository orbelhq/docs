# Installation

Orbel needs PHP 8.2 or later. With Docker, nothing else is needed on your machine.

## Install the `orbel` command

The `orbel` command creates projects and runs the commands of the project you are in.

::: code-group

```bash [Homebrew]
brew install orbelhq/tap/orbel
```

```bash [Script (Linux, macOS)]
curl -fsSL \
  https://raw.githubusercontent.com/orbelhq/cli/0.x/install.sh | sh
```

:::

On Windows, download `orbel-windows-x86_64.exe` from the
[latest release](https://github.com/orbelhq/cli/releases/latest), save it as `orbel.exe` in a folder of
your `PATH`. `orbel self-update` installs the latest release later.

## Create a project

```bash
orbel new my-api
cd my-api
orbel up
```

Your API answers on `http://localhost:8000`. Try the example endpoint:

```bash
curl -X POST http://localhost:8000/v1/users \
  -H 'Content-Type: application/json' \
  -d '{"email": "ada@example.com", "name": "Ada"}'
```

```json
{"data": {"id": 1, "email": "ada@example.com", "name": "Ada"}}
```

Without the `orbel` command, Composer creates the same project: `composer create-project orbel/php my-api`.

Every command in this documentation is typed as `orbel <command>`. The `orbel` command comes from the
global install above (Homebrew or the script): inside a project, it runs that project's commands.

## Without Docker

Install the dependencies and start the PHP built-in server:

```bash
composer install
orbel serve
```

## Check your work

```bash
orbel check
```

It runs the code style, PHPStan at max level and the tests. A change is done when it passes; the CI of
every new project runs the same command.
