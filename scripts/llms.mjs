// Writes docs/public/llms.txt (an index of the guide) and llms-full.txt (every page in one file),
// following https://llmstxt.org. The order is the one of the sidebar.
import { readFileSync, writeFileSync } from 'node:fs'

const site = 'https://orbelhq.github.io/docs'
const config = readFileSync('docs/.vitepress/config.mts', 'utf8')
const guide = 'php/0.x'
const pages = [...config.matchAll(/text: '([^']+)', link: `\$\{base\}\/([a-z-]+)`/g)]
  .filter(([, title]) => title !== 'Guide')
  .map(([, title, slug]) => ({ title, slug, body: readFileSync(`docs/${guide}/${slug}.md`, 'utf8').trim() }))

const intro = '# Orbel\n\n> Orbel is a lightweight, open source, API-first PHP framework for JSON APIs: one line per endpoint, versioned routes, validation, RFC 9457 errors, OpenAPI, MCP, strict checks with `orbel check`.\n'

writeFileSync('docs/public/llms.txt', `${intro}\n## Guide\n\n${pages
  .map(({ title, slug, body }) => `- [${title}](${site}/${guide}/${slug}): ${body.split('\n\n').find((block) => !block.startsWith('#')).replaceAll('\n', ' ')}`)
  .join('\n')}\n`)

writeFileSync('docs/public/llms-full.txt', `${intro}\n${pages.map(({ body }) => body).join('\n\n')}\n`)
console.log(`llms.txt: ${pages.length} pages`)
