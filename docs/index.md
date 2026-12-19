---
layout: home

hero:
  name: Orbel
  text: Ship APIs at the speed of thought.
  tagline: A lightweight, open source framework for JSON APIs. One line per endpoint, strict from the first commit, ready for AI agents.
  image:
    light: /mark.svg
    dark: /mark-dark.svg
    alt: Orbel
  actions:
    - theme: brand
      text: Get started
      link: /guide/installation
    - theme: alt
      text: GitHub
      link: https://github.com/orbelhq/php-framework

features:
  - title: One line per endpoint
    details: A route carries the whole contract (path, version, rules, summary). Orbel derives the validation, the errors and the OpenAPI document from it.
  - title: Versioned from day one
    details: One routes file per version, served under /v1, /v2. Deprecation and Sunset headers announce the end of a version.
  - title: Consistent JSON
    details: Every success is wrapped in a data envelope, every error is an RFC 9457 problem details response.
  - title: Built for AI agents
    details: AGENTS.md, skills, a development MCP server, and any endpoint exposed as an MCP tool with ->mcp().
  - title: Strict by default
    details: PHPStan at max level, code style and tests behind a single command, orbel check, in the CI as on your machine.
  - title: Fast in production
    details: FrankenPHP worker mode, no global state, a container built once per worker.
---
