# AI coding agents

## Introduction

Every Orbel project is ready for AI coding agents from the moment it is created. The project tells an agent its
rules, gives it a recipe for each common task, and lets it read the real state of the application, so the agent
never has to guess.

| File | Role |
| --- | --- |
| `AGENTS.md` | The single source of the project rules: commands, where code goes, names, limits. `CLAUDE.md` points to it. |
| `.ai/skills/<name>/SKILL.md` | Step-by-step recipes, each ending with `orbel check` |
| `.mcp.json` | Declares the development MCP server, `orbel mcp` |

## Skills

A skill is a recipe for one task. An agent picks the skill that matches what it was asked to do:

| Skill | When the agent uses it |
| --- | --- |
| `orbel-domain` | Create a module: model, façade, repository, resource, controller, routes and tests |
| `orbel-endpoint` | Add or change an endpoint |
| `orbel-validation` | Define what an endpoint accepts |
| `orbel-response` | Shape what an endpoint returns |
| `orbel-data` | Store data: JSON files or SQL, migrations, seeds |
| `orbel-middleware` | Add CORS, rate limiting, a cache or a middleware of your own |
| `orbel-sessions` | Sign users in and protect endpoints |
| `orbel-versioning` | Release a new API version or deprecate one |
| `orbel-testing` | Write or fix HTTP tests |
| `orbel-mcp` | Expose endpoints as MCP tools |

### Installing the skills

The skills live in `.ai/skills`. The `ai:install` command copies them to `.claude/skills` and `.agents/skills`,
where AI coding agents look for them:

```bash
orbel ai:install
```

Run the command again after you change a skill: it replaces the copies.

## One way to do each thing

Orbel keeps a single form for a route, a controller, an error and a response, so an agent has nothing to choose.
Every command accepts `--json`, and `orbel check` reports each failure with its file and line:

```bash
orbel check --json
```

An agent runs this command after each change, exactly as the continuous integration does. To let an agent call
the endpoints of your API as tools, see [MCP](./mcp).
