# Orbel documentation

The source of the Orbel documentation site, published at https://orbelhq.github.io/docs/ with its
`llms.txt` and `llms-full.txt` for AI agents.

## Write

```bash
npm install
npm run dev      # http://localhost:5173/docs/
npm run build    # writes llms.txt, then the static site in docs/.vitepress/dist
```

| Path | Content |
| --- | --- |
| `docs/index.md` | Home page |
| `docs/guide/*.md` | One page per concept, each with a complete example |
| `docs/.vitepress/config.mts` | Navigation and sidebar: add every new page there |
| `docs/.vitepress/theme/` | Orbel colors and fonts |
| `scripts/llms.mjs` | Builds `llms.txt` and `llms-full.txt` from the sidebar order |

## Rules

- English, short sentences, one concept per page, a complete example on each page.
- Document only what the released version does; describe it without comparing Orbel to other tools.
- Every push to `main` deploys the site with GitHub Pages.
