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
| `docs/php/1.x/*.md`, `docs/go/1.x/*.md` | The guide of each language: one page per concept |
| `docs/.vitepress/config.mts` | Navigation and the sidebar shared by the guides: add every new page there |
| `docs/.vitepress/theme/` | Orbel colors and fonts |
| `scripts/llms.mjs` | Builds `llms.txt` and `llms-full.txt` from the sidebar order |

## Rules

- English, short sentences, one concept per page, a complete example on each page.
- A page opens with an `## Introduction` in prose: what the feature is for. Its sections then go from the simple
  case to the advanced one, and each code block follows a sentence that introduces it. Tables are for reference;
  `> [!TIP]`, `> [!NOTE]` and `> [!WARNING]` mark what a reader must not miss.
- Document only what the released version does; describe it without comparing Orbel to other tools.
- Every push to `main` deploys the site with GitHub Pages.
