---
lastUpdated: false
editLink: false
title: Meet Capsule
description: The Docker environment of Orbel projects, in one command.
date: 2026-12-18T18:00:00Z
category: Product
sidebar: false
aside: false
---

# Meet Capsule

Capsule is the Docker environment of Orbel projects. One command picks your PHP version and adds the services you need, such as PostgreSQL, MySQL or Redis. Docker is the only thing to install on your machine.

```bash
composer require orbel/capsule --dev
orbel capsule:install --php=8.4 --with=postgres,redis
orbel up
```

`capsule:install` writes a `compose.yaml` and the matching `.env` values, on FrankenPHP images. Capsule ships the same minor as the framework. Read [Docker with Capsule](/php/0.x/docker) for every option.
