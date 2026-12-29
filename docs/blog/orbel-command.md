---
lastUpdated: false
editLink: false
sidebar: false
aside: false
title: 'The orbel command: one tool for every Orbel project'
subject: Command
description: Install one small binary, create projects in PHP or Go, and run the commands of each project from any of its folders.
date: 2026-12-21T18:00:00Z
category: Product
---

# The orbel command: one tool for every Orbel project

A developer who works on several APIs collects commands: one to start this project, another to test that one, a script
that only runs from the root folder. The `orbel` command gives them a single entry point. It creates Orbel projects
in PHP and in Go, and inside a project it runs the commands of that project.

This post covers version 0.2: how to install it, what it does, and how it stays out of the way.

## Install it once

On macOS and Linux, install it with Homebrew:

```bash
brew install orbelhq/tap/orbel
```

Without Homebrew, a script downloads the binary to `~/.orbel/bin`:

```bash
curl -fsSL \
  https://raw.githubusercontent.com/orbelhq/cli/0.x/install.sh | sh
```

On Windows, download `orbel-windows-x86_64.exe` from the
[latest release](https://github.com/orbelhq/cli/releases/latest) and save it as `orbel.exe` in a folder of your
`PATH`.

The command is one small binary written in Rust. It exists for Linux and macOS, on Intel and ARM processors, and for
Windows on x86_64. It starts at once and needs nothing else to run.

## Create a project

`orbel new` takes the name of the folder to create:

```bash
orbel new my-api
```

This creates a PHP project. For a Go project, name the language:

```bash
orbel new my-api --lang=go
```

Behind the command, each language keeps its own tools, and you need only those of the language you use:

| Language | You need | Where the project comes from |
| --- | --- | --- |
| PHP | PHP 8.4 or later, Composer | The `orbel/php` package |
| Go | Go 1.26.12 or later, Git | The `orbelhq/go` repository, without its history |

The new project has its `.env` file, written from `.env.example`. Add `--git` to start a repository with a first
commit:

```bash
orbel new my-api --lang=go --git
```

```text
Your API is ready: cd my-api && orbel serve
```

## The commands belong to the project

Outside a project, `orbel` knows three commands: `new`, `list` and `self-update`. Inside a project, it knows many
more, and it does not contain any of them.

When you type `orbel routes`, the command looks for the closest Orbel project, from the current folder up. It then
hands your arguments to the command line that this project ships:

- in PHP, the `orbel` script at the root of the project;
- in Go, the program in `cmd/orbel`.

This has two consequences you feel every day. You can run a command from any subfolder, and each project answers with
the version of Orbel it has installed. Updating `orbel` never changes how an existing project behaves, and two projects
on different versions do not get in each other's way.

If you do not have the global command, on a server for example, the project still works alone:
`php orbel routes` in PHP, `go run ./cmd/orbel routes` in Go.

## The same habits in PHP and Go

These commands exist in both languages:

| Command | What it does |
| --- | --- |
| `orbel serve` | Starts the API without Docker |
| `orbel up`, `orbel logs`, `orbel down` | Start, follow and stop the API with Docker |
| `orbel routes` | Lists the routes, with their version and their handler |
| `orbel openapi` | Prints the OpenAPI document |
| `orbel migrate` | Applies the SQL migrations |
| `orbel check` | Runs the style, the static analysis and the tests |
| `orbel mcp` | Starts the server that coding agents use to read the project |

Names made of two words follow the custom of each language. PHP writes them with a colon, and Go with a space:

```bash
orbel make:resource Product name:string price:int   # PHP
orbel make resource Product name:string price:int   # Go
```

You do not have to remember which is which: `orbel list` shows the commands of the project you are in.

## Made for scripts too

A person reads text, and a script reads JSON. Add `--json`, and the command prints one JSON object on the standard
output:

```bash
orbel --version --json
```

```json
{"version":"0.2.0"}
```

The errors follow the same rule, so a script never has to guess from a sentence:

```bash
orbel new my-api --lang=ruby --json
```

```json
{"error":"Unknown language ruby: use one of php, go"}
```

The exit code tells the rest:

| Code | Meaning |
| --- | --- |
| `0` | The command succeeded |
| `1` | The command ran and failed |
| `2` | The command line is wrong |

Inside a project, `orbel` returns the exit code of the project's own command. In a continuous integration job,
`orbel check` therefore fails the build exactly when the project fails its checks. A coding agent reads the same
signals.

## Keep it up to date

If you installed `orbel` with the script or by hand, it replaces itself with the latest release:

```bash
orbel self-update
```

If you installed it with Homebrew, let Homebrew do it with `brew upgrade orbel`. Each release updates the formula.

## Get started

Install the command, then create your first project:

```bash
brew install orbelhq/tap/orbel
orbel new my-api
```

From there, read the tour of [Orbel for PHP](/blog/orbel-php) or [Orbel for Go](/blog/orbel-go). The code of the
command is on [GitHub](https://github.com/orbelhq/cli), with
[the contract](https://github.com/orbelhq/cli/blob/v0.5.1/LANGUAGES.md) that a new language follows to join it.
