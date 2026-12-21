// Writes docs/public/llms.txt (an index of the guides) and llms-full.txt (every page in one file),
// following https://llmstxt.org. The order is the one of the sidebar of each guide.
import { readFileSync, writeFileSync } from 'node:fs'

const site = 'https://orbelhq.com'
const config = readFileSync('docs/.vitepress/config.mts', 'utf8')

// The sidebar is shared by the guides: each guide fills in its own pages (`language.controllers`, ...).
const shared = config.split('const sidebar = ')[1].split('type Item')[0]
const pagePattern = /text: '([^']+)', link: `\$\{base\}\/([a-z-]+)`/g
const pagesOf = (source) => [...source.matchAll(pagePattern)].map(([, title, slug]) => ({ title, slug }))

// The newest version of each guide, the first of its list in docs/.vitepress/theme/guides.ts.
const versions = readFileSync('docs/.vitepress/theme/guides.ts', 'utf8')
const latest = (language) => versions.match(new RegExp(`${language}: \\{[^}]*versions: \\['([^']+)'`))[1]

const guides = [
  { name: 'PHP', folder: `php/${latest('php')}`, source: config.split('const guide = ')[1].split('const goGuide = ')[0] },
  { name: 'Go', folder: `go/${latest('go')}`, source: config.split('const goGuide = ')[1].split('export default')[0] },
].map((guide) => {
  const own = Object.fromEntries(
    [...guide.source.matchAll(/(\w+): \{ text: '([^']+)', link: `\$\{base\}\/([a-z-]+)`/g)]
      .map(([, key, title, slug]) => [key, { title, slug }]),
  )
  const order = [...shared.matchAll(/text: '[^']+', link: `\$\{base\}\/[a-z-]+`|language\.(controllers|models)\b/g)]
    .map(([match, key]) => (key ? own[key] : pagesOf(match)[0]))

  return {
    ...guide,
    // The title is the one of the page: the sidebar names two pages "Getting started".
    pages: order.map(({ slug }) => {
      const body = readFileSync(`docs/${guide.folder}/${slug}.md`, 'utf8').trim()

      return { title: body.split('\n')[0].replace(/^# /, ''), slug, body }
    }),
  }
})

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
