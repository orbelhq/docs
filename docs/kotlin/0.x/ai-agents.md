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

## Skills

A skill is a recipe for one task. `AGENTS.md` tells an agent to read the one that matches what it was asked to do:

| Skill | When the agent uses it |
| --- | --- |
| `orbel-domain` | Add a business domain, flat or in layers: its folder, its table and its tests |
| `orbel-endpoint` | Add or change an endpoint |
| `orbel-validation` | Define what an endpoint accepts |
| `orbel-response` | Shape what an endpoint returns |
| `orbel-data` | Store data: tables, migrations, business rules, queries, seeds |
| `orbel-middleware` | Add CORS, a rate limit, a cache or a middleware of your own |
| `orbel-sessions` | Sign clients in and protect endpoints |
| `orbel-versioning` | Release a new API version or deprecate one |
| `orbel-testing` | Write or fix the tests |

An agent that looks for its skills in a folder of its own, such as `.claude/skills`, finds them there once you copy them:

```bash
mkdir -p .claude/skills
cp -R .ai/skills/. .claude/skills/
```

## Reading the application

Every command accepts `--json`, so an agent reads its result without parsing text. Two of them describe the API as it
is, with the schema of each input:

```bash
orbel routes --json
orbel openapi
```

## One way to do each thing

Orbel keeps a single form for a route, a handler, an input, an error and a response, so an agent has nothing to choose.
A mistake is caught early:

- The compiler refuses a value of the wrong type, and an error of a [layered domain](./layers) that has no status.
- The API does not start with a handler that does not fit its route, and lists every mistake at once.
- `orbel check` names a file that goes over a limit, and refuses a comment or a setting that silences a finding.

An agent either fixes the cause, or stops. It runs this command after each change, exactly as the continuous integration
does:

```bash
orbel check --json
```

### Checking before each commit

In a Git repository (run `git init` first, or create the project with `orbel new --git`), one command installs the hooks
of the project:

```bash
git config core.hooksPath .githooks
```

Each commit then runs ktlint, detekt and the rules of Orbel, and each push runs the whole check. A mistake stays on your
machine until it is fixed.
