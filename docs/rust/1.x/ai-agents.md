# AI coding agents

## Introduction

Every Orbel project is ready for AI coding agents from the moment it is created. The project tells an agent its
rules, gives it a recipe for each common task, and lets it read the real state of the application, so the agent
never has to guess.

| File | Role |
| --- | --- |
| `AGENTS.md` | The single source of the project rules: commands, where code goes, names, limits |
| `CLAUDE.md`, `.github/copilot-instructions.md`, `.cursor/rules/project.mdc` | A pointer to `AGENTS.md`, for the agents that read another file |
| `.ai/skills/<name>/SKILL.md` | Step-by-step recipes, one per task |
| `.mcp.json` | Declares the development MCP server, `orbel mcp` |

## Skills

A skill is a recipe for one task. An agent picks the skill that matches what it was asked to do:

| Skill | When the agent uses it |
| --- | --- |
| `orbel-domain` | Add a business domain, flat or in layers: its module, its table and its tests |
| `orbel-endpoint` | Add or change an endpoint |
| `orbel-validation` | Define what an endpoint accepts |
| `orbel-response` | Shape what an endpoint returns |
| `orbel-data` | Store data: tables, migrations, business rules, queries, seeds |
| `orbel-middleware` | Add CORS, a rate limit, a cache or a middleware of your own |
| `orbel-sessions` | Sign clients in and protect endpoints |
| `orbel-versioning` | Release a new API version or deprecate one |
| `orbel-testing` | Write or fix the tests |
| `orbel-mcp` | Read the project through MCP, or expose endpoints as tools |

### Installing the skills

The skills live in `.ai/skills`. The `ai install` command copies them to `.claude/skills` and `.agents/skills`,
where AI coding agents look for them:

```bash
orbel ai install
```

Run the command again after you change a skill: it replaces the copies.

## One way to do each thing

Orbel keeps a single form for a route, a handler, an input, an error and a response, so an agent has nothing to choose.
A mistake is caught early: a handler that Orbel cannot describe does not compile, and `orbel check` names a file that
leaves its role. An `#[allow]` that silences a finding fails the check, and so does a test that is ignored or a line
that no test runs. The settings of Clippy, of rustfmt and of the compiler are pinned by the framework: loosening one of
them fails too. An agent either fixes the cause, or stops.

Every command accepts `--json`, so an agent reads its result without parsing text:

```bash
orbel check --json
```

An agent runs this command after each change, exactly as the continuous integration does. To let an agent call
the endpoints of your API as tools, see [MCP](./mcp).

### Checking before each commit

To check each commit and each push, install the Git hooks of the project once:

```bash
cargo xtask hooks
```

Each commit then runs the format, the strict rules and Clippy, and each push runs the whole check.
