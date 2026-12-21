# Orbel documentation

The source of the Orbel documentation site, published at https://orbelhq.com with its
`llms.txt` and `llms-full.txt` for AI agents.

## Write

```bash
npm install
npm run dev      # http://localhost:5173/
npm run build    # writes llms.txt, then the static site in docs/.vitepress/dist
```

| Path | Content |
| --- | --- |
| `docs/index.md` | Home page |
| `docs/php/2.x/*.md`, `docs/php/1.x/*.md`, `docs/go/1.x/*.md` | The guide of each language and version: one page per concept |
| `docs/.vitepress/theme/guides.ts` | The versions of each guide, newest first: the site opens and searches the newest |
| `docs/.vitepress/config.mts` | Navigation and the sidebar shared by the guides: add every new page there |
| `docs/.vitepress/theme/` | Orbel colors and fonts |
| `scripts/llms.mjs` | Builds `llms.txt` and `llms-full.txt` from the sidebar order |

## Write a blog post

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

The blog page, the home page and `/blog/feed.xml` (RSS) list every published post by themselves. A post goes
online when it reaches `main`.

## Rules

- English, short sentences, one concept per page, a complete example on each page.
- A page opens with an `## Introduction` in prose: what the feature is for. Its sections then go from the simple
  case to the advanced one, and each code block follows a sentence that introduces it. Tables are for reference;
  `> [!TIP]`, `> [!NOTE]` and `> [!WARNING]` mark what a reader must not miss.
- Document only what the released version does; describe it without comparing Orbel to other tools.
- Every push to `main` deploys the site with GitHub Pages.
