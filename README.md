<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/orbelhq/.github/main/profile/art/orbel-logotype-reverse.svg">
    <img src="https://raw.githubusercontent.com/orbelhq/.github/main/profile/art/orbel-logotype.svg" alt="Orbel" width="260">
  </picture>
</p>

<p align="center"><strong>Production APIs, domain by domain.</strong></p>

<p align="center">
  <a href="https://github.com/orbelhq/docs/actions/workflows/deploy.yml"><img src="https://github.com/orbelhq/docs/actions/workflows/deploy.yml/badge.svg" alt="Deploy"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License"></a>
</p>

## About the Orbel Documentation

This is the source of [orbelhq.com](https://orbelhq.com), the documentation site of
[Orbel](https://github.com/orbelhq), for people and for AI agents. It is built with [VitePress](https://vitepress.dev).

## Getting Started

```bash
npm install
npm run dev      # http://localhost:5173/
npm run build    # the static site and the files for AI agents, in docs/.vitepress/dist
```

## Structure

| Path | Content |
| --- | --- |
| `docs/index.md` | Home page |
| `docs/php/4.x/*.md`, `docs/php/3.x/*.md`, `docs/php/2.x/*.md`, `docs/php/1.x/*.md`, `docs/go/2.x/*.md`, `docs/go/1.x/*.md`, `docs/rust/1.x/*.md`, `docs/node/1.x/*.md`, `docs/kotlin/0.x/*.md` | The guide of each language and version: one page per concept |
| `docs/.vitepress/theme/guides.ts` | The versions of each guide, newest first: the site opens and searches the newest |
| `docs/.vitepress/config.mts` | Navigation and the sidebar shared by the guides: add every new page there |
| `docs/.vitepress/theme/` | Orbel colors and fonts |
| `docs/.vitepress/agents.ts` | Writes the files for AI agents after each build |
| `docs/.vitepress/seo.ts` | The title, description, preview tags and structured data of each page |
| `docs/public/og.png` | The image shown with a shared link |
| `docs/public/robots.txt` | What search engines and AI agents may do with the content |
| `docs/public/.well-known/agent-skills/` | The skills that teach an agent to use Orbel, one `SKILL.md` per folder |

## Writing Rules

- English, short sentences, one concept per page, a complete example on each page.
- A page opens with an `## Introduction` in prose: what the feature is for. Its sections then go from the simple
  case to the advanced one, and each code block follows a sentence that introduces it. Tables are for reference;
  `> [!TIP]`, `> [!NOTE]` and `> [!WARNING]` mark what a reader must not miss.
- Document only what the released version does; describe it without comparing Orbel to other tools.
- Every push to `main` deploys the site with GitHub Pages.

## Writing a Blog Post

A post is one Markdown file in `docs/blog/`, named after its URL: `docs/blog/orbel-1-1.md` is served at
`/blog/orbel-1-1`. Start it from this front matter:

```markdown
---
lastUpdated: false
editLink: false
sidebar: false
aside: false
title: 'Orbel 1.1: what it brings'
description: One sentence for the blog list, the RSS feed and the preview of a shared link.
date: 2027-01-15T10:00:00Z
category: Release
author: Ada Lovelace
draft: true
---

# Orbel 1.1: what it brings

The first paragraph says what changed and for whom.
```

| Key | What it does |
| --- | --- |
| `title`, `description` | The title and summary in the blog list, the RSS feed and the preview of a shared link |
| `date` | The publication date, in UTC: the blog lists the newest first |
| `category` | `Release`, `Product` or `Guide`: the filters of the blog page |
| `author` | The name shown under the title; `The Orbel team` when left out |
| `draft` | `true` keeps the post out of the published site; `npm run dev` still shows it. Remove the line to publish |

The blog page, the home page, `/llms.txt` and `/blog/feed.xml` (RSS) list every published post by themselves. A post
goes online when it reaches `main`.

## What AI Agents Read

The build writes these files by itself from the pages, the sidebar and the blog:

| URL | Content |
| --- | --- |
| `/php/4.x/routing.md`, `/blog/orbel-php.md`... | Every page as Markdown, at its URL with `.md`; each HTML page points to it |
| `/llms.txt` | The list of the pages of the newest guides and of the blog posts, with a summary |
| `/llms-full.txt` | The newest guides in one file |
| `/sitemap.xml` | Every page of the newest guides and of the blog, for crawlers |
| `/.well-known/agent-skills/index.json` | The skills, each with the digest of its file |
| `/.well-known/ard.json`, `/.well-known/ai-catalog.json` | The same skills, in the format of [Agentic Resource Discovery](https://agenticresourcediscovery.org) |

The site also gives two read-only tools, search and read a page, to agents that run in a browser with
[WebMCP](https://webmachinelearning.github.io/webmcp/): `docs/.vitepress/theme/webmcp.ts`.

When a new version of a guide is released, update the links and commands of its skill in
`docs/public/.well-known/agent-skills/`.

## Contributing

Thank you for considering contributing to Orbel! A typo or an unclear sentence is a good first pull request. Work on
your own fork, from `main`, and check that `npm run build` passes; the [contribution
guide](https://github.com/orbelhq/.github/blob/main/CONTRIBUTING.md) gives the steps. Questions, bugs and ideas go to
the [issues of php-framework](https://github.com/orbelhq/php-framework/issues), whatever the subject.

## Code of Conduct

To keep the Orbel community welcoming to all, please read and respect the
[Code of Conduct](https://github.com/orbelhq/.github/blob/main/CODE_OF_CONDUCT.md).

## Security Vulnerabilities

Please do not open a public issue for a security problem: follow the
[security policy](https://github.com/orbelhq/php-framework/security/policy).

## License

Orbel is open source software licensed under the [MIT license](LICENSE).
