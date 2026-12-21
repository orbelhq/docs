---
lastUpdated: false
editLink: false
sidebar: false
aside: false
title: 'Station: run your Orbel projects from a desktop app'
description: Orbel Station runs PHP projects on macOS, Linux and Windows with nothing else to install, on the PHP version each one asks for.
date: 2026-12-21T19:30:00Z
category: Product
---

# Station: run your Orbel projects from a desktop app

Running a PHP project usually starts with everything except the project: a version of PHP, its extensions, Composer,
a web server, sometimes Docker. Orbel Station replaces that list with one desktop app. You open a project, press
**Start**, and the API answers in your browser.

Station 0.1 is an early version, for PHP projects. This post explains what it does, how it works underneath, and
what is still missing.

## Your first project in Station

Download the app for your system from the [releases](https://github.com/orbelhq/station/releases/latest):

| System | File |
| --- | --- |
| macOS, Apple silicon | `.dmg` |
| Linux, x86_64 | `.AppImage` or `.deb` |
| Windows, x86_64 | `-setup.exe` |

Then press **Open a folder** and choose an Orbel project. Station recognizes it from its `composer.json`, which
requires `orbel/framework`. Press **Start**, and Station does the rest:

1. It downloads the PHP runtime of the project, the first time you use that version.
2. It installs the dependencies with Composer, if the `vendor` folder is missing.
3. It starts the server and shows its logs.

The button next to **Stop** opens the address of the API. The first project gets `http://localhost:8000`, the next
one `http://localhost:8001`, and so on, so several projects run side by side.

## One PHP version per project

Two projects rarely move to a new PHP version on the same day. In Station, the version is a setting of each project:
choose it in the list next to the project name. If the project is running, it stops, and the next start uses the new
version.

Orbel 2.0 needs PHP 8.4 or 8.5. On macOS and Linux, Station also offers 8.2 and 8.3 for older projects. Each version
is downloaded once and kept apart from the PHP of your system, which Station never touches.

## What runs underneath

The runtime is [FrankenPHP](https://frankenphp.dev), which is both the web server and the PHP command line. Station
runs it in worker mode: the application stays in memory between two requests, and the workers restart when a PHP file
changes.

Everything Station needs lives in one folder, `~/.orbel/station`:

```text
~/.orbel/station/
├── runtimes/       one folder per PHP version, and Composer
├── projects.json   your projects, with their port and version
└── domains/        the proxy and the certificates of the .test domains
```

In your projects, Station writes nothing except the `vendor` folder. **Remove** only takes a project off the list: its
files stay on your disk.

## Local domains over HTTPS

A port is easy to forget, and some browser features need HTTPS. **Use .test domains** gives each project an address
such as `https://my-api.test`, next to its port.

Station creates a certificate authority on your machine, asks the system to trust it, and starts a proxy on port 443
that sends each domain to the right project. The system asks for your administrator password, because this changes
three things and no more:

- the list of trusted certificates, which receives the local authority;
- the hosts file, where Station writes only between its own two marks;
- on Linux, the right for the proxy to listen on port 443.

The private key of the authority never leaves your computer. When you add a project later, the system asks again, to
write the new domain in the hosts file.

## When the project needs a database

The built-in runtime fits a project that stores its data in JSON files or SQLite. When a project needs PostgreSQL,
MySQL or Redis, describe them with [Capsule](/blog/capsule):

```bash
orbel capsule:install --with=postgres
```

Once the project has a `compose.yaml`, Station shows a choice of engine. **Native** keeps the built-in runtime.
**Docker (Capsule)** runs the containers of the project instead, with the port and the PHP version set in Station.
Docker must be installed for that engine only.

## In the background

Closing the window does not stop your projects. Station stays in the menu bar, where you can open the window again,
stop every project or quit. Quitting stops the servers.

When a server stops by itself, its logs stay on screen, so you can read why. Station also looks for a new version when
it opens, installs it in the background and offers to restart.

## What 0.1 does not do yet

Station is in early development, and three limits of 0.1 are good to know:

- **Installing a project.** On macOS and Linux, **New project** can stop on an installation script of the project
  template, and so can **Start** when the `vendor` folder is missing. Create the project with the
  [`orbel` command](/blog/orbel-command), which installs the dependencies, then use **Open a folder**.
- **Domains on macOS.** **Use .test domains** does not turn on there. The ports work as usual.
- **Languages.** Station runs PHP projects. For a [Go project](/blog/orbel-go), use `orbel serve`.

The first two are fixed in the code and will be part of the next release, along with a new interface: a page for each
project, logs you can filter and download, a page to manage the runtimes, and keyboard shortcuts.

## Get started

Download [Station](https://github.com/orbelhq/station/releases/latest), open a project and press **Start**. The code
is on [GitHub](https://github.com/orbelhq/station). If you prefer the terminal, the
[`orbel` command](/blog/orbel-command) creates and runs the same projects.
