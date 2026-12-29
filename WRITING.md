# Writing for the Orbel Website

How to write a page or a blog post for [orbelhq.com](https://orbelhq.com). To send your change, follow the
[contribution guide](https://github.com/orbelhq/.github/blob/main/CONTRIBUTING.md).

Before you send it, check that `npm run build` passes. Everything that reaches `main` is published on the site.

## Writing a Page

- **English, in short sentences.** One subject per page, with a complete example.
- **Start with the reason.** A page opens with an `## Introduction` that says what the feature is for.
- **From simple to advanced.** Each block of code follows a sentence that introduces it.
- **Only what exists.** Describe what the released version does, without comparing Orbel to other tools. Until 4.0 is
  released, the guides are a preview: they show only what is decided. Only the page "The command
  line", where someone would install Orbel, says that 4.0 is not out, and it does so by itself.
- **Tables are for reference.** `> [!TIP]`, `> [!NOTE]` and `> [!WARNING]` mark what a reader must not miss.

The guide of a language lives in `docs/<language>/<version>/`. A new version, or a new page of the sidebar,
joins the lists in `docs/.vitepress/theme/guides.ts`. The five guides have the same pages.

## Sizes of Text

The site and the guides use six sizes of one font, Schibsted Grotesk. They live in `docs/.vitepress/theme/style.css`, from
`--t-1` to `--t-6`. A component takes one of them, never a number of its own.

| What it is | Size | Line height | Letter spacing | Weight |
| --- | --- | --- | --- | --- |
| Title of a page, `h1` | `--t-6`, 32 to 40 px | 1.1 | -0.03em | 500 |
| Title of a section of the site, `.o-say` | `--t-5`, 28 to 32 px | 1.2 | -0.03em | 500 |
| Title of a section of a guide, `h2` | `--t-4`, 24 px | 1.3 | -0.028em | 500 |
| Title of a part, `h3` | `--t-3`, 18 px | 1.4 | -0.012em | 500 |
| Description under the title of a page | `--t-3`, 18 px | 1.5 | 0 | 400 |
| Text | `--t-2`, 16 px | 1.5, and 1.75 in a guide | 0 | 400 |
| Menu, button, label, table, note | `--t-1`, 14 px | 1.5 | 0 | 400, and 500 on a button |

- **One `h1` per page**, then `h2`, then `h3`, without a jump.
- **A title is never smaller than its text.** The name of a row in a table may have the size of its text, in weight 500.
- **A line holds 85 letters at most**, and a description about 40.
- **Ink for titles, gray for descriptions.** Any text keeps a contrast of 4.5 to 1.
- **Nothing under 14 px, except code**: a block of code is 13 px in Geist Mono, which looks larger.

The top of a page of the site has rules of its own:

- **Three things**: a title of two short sentences, one on each line, a description of three lines at most, and one or two buttons.
- **The buttons are in the first screen**, on a phone too, and they are at least 44 px high.
- **The next section shows**: on a computer, the top takes less than two thirds of the screen, and 540 px at most.
- **No text on the drawing.** The drawing goes under the text when the screen is narrow.
- **It follows the visitor.** Sizes are in rem and the widths where the layout changes in em, so the page still reads with
  a text twice as large, and on a screen of 320 px.

The rest of a page of the site keeps the same order for the reader:

- **White space separates two parts**, not a line. There is always more space between two parts than inside one, and a title
  stays closer to its own text than to the part before it. One black band per page marks a change of subject.
- **A line has a reason.** It stays between the rows of a table, between links that take the whole width, or in a drawing. It never
  separates the items of a simple list. Try more space first.
- **Words on the left, with their button. On the right, one thing to look at**, that shows the same idea. `SitePart.vue` keeps this
  order, and `NextStep.vue` closes every page in black.
- **A name above a title** is for the home page only, where each part leads to a page of the menu.
- **An example says so**, with `.o-example`, until a real one takes its place.
- **The offer comes first.** The first section says what the page offers. An example, a detail or a drawing comes after it.
- **One size for the title of every section**, whatever the section holds.
- **A second column starts at one of two places**: a third of the page, or its middle.
- **The icons of the callouts stay in the guides.** On the site, a colour is one word or one line.

The use of space and lines follows the Nielsen Norman Group, on [proximity](https://www.nngroup.com/articles/gestalt-proximity/)
and [common region](https://www.nngroup.com/articles/common-region/), and the page of
[Material Design](https://m1.material.io/components/dividers.html) on dividers.

The contrast, the text twice as large and the screen of 320 px come from the level AA of the
[Web Content Accessibility Guidelines](https://www.w3.org/TR/WCAG22/). The other numbers are our choice.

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
subject: Go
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
| `subject` | One or two words, in large letters on the blog list: a language, or a tool. Without it, the list shows the category |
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
