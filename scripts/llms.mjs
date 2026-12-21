// Writes docs/public/llms.txt (an index of the guides) and llms-full.txt (every page in one file),
// following https://llmstxt.org. The order is the one of the sidebar of each guide.
import { readFileSync, writeFileSync } from 'node:fs'

const site = 'https://orbelhq.com'
const config = readFileSync('docs/.vitepress/config.mts', 'utf8')

// The sidebar of a guide is the source between its declaration and the next one.
const guides = [
  { name: 'PHP', folder: 'php/1.x', source: config.split('const guide = ')[1].split('const goGuide = ')[0] },
  { name: 'Go', folder: 'go/1.x', source: config.split('const goGuide = ')[1].split('export default')[0] },
].map((guide) => ({
  ...guide,
  pages: [...guide.source.matchAll(/text: '([^']+)', link: `\$\{base\}\/([a-z-]+)`/g)].map(([, title, slug]) => ({
    title,
    slug,
    body: readFileSync(`docs/${guide.folder}/${slug}.md`, 'utf8').trim(),
  })),
}))

const intro = '# Orbel\n\n> Orbel is a lightweight, open source, API-first framework for JSON APIs, in PHP and Go: one line per endpoint, versioned routes, validation, RFC 9457 errors, OpenAPI, MCP, strict checks with `orbel check`.\n'

const summary = (body) => body.split('\n\n').find((block) => !block.startsWith('#')).replaceAll('\n', ' ')

writeFileSync('docs/public/llms.txt', `${intro}${guides
  .map(({ name, folder, pages }) => `\n## ${name} guide\n\n${pages
    .map(({ title, slug, body }) => `- [${title}](${site}/${folder}/${slug}): ${summary(body)}`)
    .join('\n')}\n`)
  .join('')}`)

writeFileSync('docs/public/llms-full.txt', `${intro}${guides
  .map(({ name, pages }) => `\n# ${name} guide\n\n${pages.map(({ body }) => body).join('\n\n')}\n`)
  .join('')}`)
console.log(`llms.txt: ${guides.map(({ name, pages }) => `${pages.length} ${name} pages`).join(', ')}`)
