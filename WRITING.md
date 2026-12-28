# Writing for the Orbel Website

How to write a page or a blog post for [orbelhq.com](https://orbelhq.com). To send your change, follow the
[contribution guide](https://github.com/orbelhq/.github/blob/main/CONTRIBUTING.md).

Before you send it, check that `npm run build` passes. Everything that reaches `main` is published on the site.

## Writing a Page

- **English, in short sentences.** One subject per page, with a complete example.
- **Start with the reason.** A page opens with an `## Introduction` that says what the feature is for.
- **From simple to advanced.** Each block of code follows a sentence that introduces it.
- **Only what exists.** Describe what the released version does, without comparing Orbel to other tools. Until 4.0 is
  released, the guides are a preview: they show only what is decided, and each page says so by itself.
- **Tables are for reference.** `> [!TIP]`, `> [!NOTE]` and `> [!WARNING]` mark what a reader must not miss.

The guide of a language lives in `docs/<language>/<version>/`. A new version, or a new page of the sidebar,
joins the lists in `docs/.vitepress/theme/guides.ts`. The five guides have the same pages.

## Writing a Blog Post

A post is one Markdown file in `docs/blog/`, named after its address: `docs/blog/my-post.md` is served at
`/blog/my-post`. Start it like this:

```markdown
---
lastUpdated: false
editLink: false
sidebar: false
aside: false
title: 'The title of the post'
description: One sentence for the blog list, the RSS feed and the preview of a shared link.
date: 2027-01-15T10:00:00Z
category: Release
author: Ada Lovelace
draft: true
---

# The title of the post

The first paragraph says what is new, and for whom.
```

| Key | What it does |
| --- | --- |
| `title`, `description` | What the blog list, the RSS feed and the preview of a shared link show |
| `date` | The date of publication, in UTC. The newest post comes first |
| `category` | `Release`, `Product` or `Guide`: the filters of the blog |
| `author` | The name under the title. Without it, the site shows `The Orbel team` |
| `draft` | `true` keeps the post out of the published site, and `npm run dev` still shows it. Remove the line to publish |

The blog, the home page and the RSS feed list a published post by themselves.

## What the Site Makes by Itself

Never write these files by hand. The build makes them from the pages, the sidebar and the blog:

| Address | Content |
| --- | --- |
| The address of a page, with `.md` | The same page in Markdown |
| `/llms.txt` | The list of the pages and the posts, with a summary |
| `/llms-full.txt` | The newest guides in one file |
| `/sitemap.xml` | The pages, for search engines |
| `/blog/feed.xml` | The RSS feed of the blog |
| `/.well-known/agent-skills/index.json` | The skills that teach an agent to use Orbel |
| `/.well-known/ard.json`, `/.well-known/ai-catalog.json` | The same skills, in the format of [Agentic Resource Discovery](https://agenticresourcediscovery.org) |

A skill is a `SKILL.md` file in its own folder, in `docs/public/.well-known/agent-skills/`. Update its links and its
commands with each new version of a guide.

An agent that runs in a browser can also search the site and read a page, through
[WebMCP](https://webmachinelearning.github.io/webmcp/): see `docs/.vitepress/theme/webmcp.ts`.
