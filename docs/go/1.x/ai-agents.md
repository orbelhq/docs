# AI coding agents

## Introduction

Every Orbel project is ready for a coding agent from the moment it is created. The project gives an agent its rules
in one file, a recipe for each common task, and one command that says whether the work is done:

| File or command | What the agent gets |
| --- | --- |
| `AGENTS.md` | The commands, where code goes, the limits, what is never done, and a check before handing back |
| `CLAUDE.md`, `.github/copilot-instructions.md`, `.cursor/rules/project.mdc` | A pointer to `AGENTS.md`, for Claude Code, Copilot and Cursor |
| `.ai/skills/` | Recipes: a domain, an endpoint, validation, data, tests, sessions, MCP and versions |
| `orbel mcp` | The routes, the OpenAPI document and the checks, as MCP tools |
| `orbel check` | The verdict: style, vet, lint, strict rules and tests |

## Installing the skills

The skills live in `.ai/skills`. The `ai install` command copies them to `.claude/skills` and `.agents/skills`,
where agents look for them:

```bash
orbel ai install
```

## Limits the agent cannot bend

`orbel check` refuses code over these limits, the tests included:

| Rule | Limit |
| --- | --- |
| Cyclomatic complexity of a function | 3 |
| Statements / lines of a function | 8 / 20 |
| Nesting of blocks, function literals included | 1 |
| Parameters of a constructor | 2 |
| Vague names (`data`, `item`, `temp`, `helper`, `manager`, `util`...) | 0 |
| Linter directives (`//nolint`, `//lint:ignore`...) | 0 |
| HTTP in the application layer | 0 |
| Characters of a line | 120 |

A directive that silences a finding fails the check, and so does a `.golangci.yml` with an exclusion or a loosened
limit. An agent either fixes the cause, or stops.

### Checking before each commit

To run `orbel check` before each commit, point Git to the hooks of the project:

```bash
git config core.hooksPath .githooks
```

The continuous integration runs the same command. To let an agent call the endpoints of your API as tools, see
[MCP](./mcp).
