# AI coding agents

Every Orbel project is ready for AI coding agents from its creation. An agent finds the rules, the
recipes and the real state of the application without guessing.

| File | Role |
| --- | --- |
| `AGENTS.md` | The single source of the project rules: commands, where code goes, names, limits. `CLAUDE.md` points to it. |
| `.ai/skills/<name>/SKILL.md` | Step-by-step recipes, each ending with `./orbel check` |
| `.mcp.json` | Declares the development MCP server, `./orbel mcp` |

## Skills

| Skill | When the agent uses it |
| --- | --- |
| `orbel-domain` | Create a business domain: model, repository, resource, controller |
| `orbel-endpoint` | Add or change an endpoint |
| `orbel-validation` | Define what an endpoint accepts |
| `orbel-response` | Shape what an endpoint returns |
| `orbel-versioning` | Release a new API version or deprecate one |
| `orbel-testing` | Write or fix HTTP tests |
| `orbel-mcp` | Expose endpoints as MCP tools |

## Install the skills for your agent

The skills live in `.ai/skills`. `ai:install` copies them to `.claude/skills` and `.agents/skills`,
where AI coding agents look for them:

```bash
./orbel ai:install
```

Run it again after you change a skill: it replaces the copies.

## One way to do each thing

Orbel keeps one form for a route, a controller, an error and a response, so an agent has nothing to
choose. Every command accepts `--json`, and `./orbel check` returns each failure with its file and line:
an agent runs it after each change, exactly as the CI does.

```bash
./orbel check --json
```
