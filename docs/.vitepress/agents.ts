// What AI agents read, written after each build: every page as Markdown next to its HTML, llms.txt, llms-full.txt
// and the two catalogs of the skills in docs/public/.well-known/agent-skills.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'
import type { DefaultTheme, SiteConfig } from 'vitepress'
import { publishedPosts, site } from './blog'
import { guides, isPreviewPage, latest, previewNote, type GuideLanguage } from './theme/guides'

const intro = '# Orbel\n\n> Orbel is an open source, API-first framework for JSON APIs in production, in PHP, Go, Rust, Node.js and Kotlin: code organised by business domain, one line per route, validation, RFC 9457 errors, OpenAPI, strict checks with `orbel check`. It cannot be installed yet: the first official version is 4.0.\n'

type Skill = { name: string; title: string; description: string; url: string; digest: string }
type GuidePage = { path: string; title: string; summary: string; body: string }

export async function writeAgentFiles(config: SiteConfig): Promise<void> {
  const write = (path: string, content: string) => {
    mkdirSync(dirname(join(config.outDir, path)), { recursive: true })
    writeFileSync(join(config.outDir, path), content)
  }
  const read = (page: string) => toMarkdown(page, readFileSync(join(config.srcDir, page), 'utf8'), config.pages)

  config.pages.forEach((page) => write(page, read(page)))

  const newest = (Object.keys(guides) as GuideLanguage[]).map((language) => ({
    name: guides[language].name,
    pages: guidePages(config, `/${language}/${latest(language)}/`, read),
  }))
  const pages = sitePages(config)
  const blog = await blogSection()
  const index = `${intro}${siteSection(pages)}${newest.map(guideSection).join('')}\n${blog}`

  write('llms.txt', index)
  write('llms-full.txt', `${intro}${newest
    .map(({ name, pages }) => `\n# ${name} guide\n\n${pages.map(({ body }) => body).join('\n')}`)
    .join('')}`)

  // The source of these three pages is a Vue component: their Markdown is the list they show.
  write('index.md', index)
  write('docs.md', index)
  pages.forEach(({ path, body }) => write(path, body))
  write('blog/index.md', blog.replace('## Blog', '# Orbel blog'))

  const skills = readSkills(join(config.srcDir, 'public/.well-known/agent-skills'))

  write('.well-known/agent-skills/index.json', skillIndex(skills))
  // ai-catalog.json is the name that ard.json replaces: agents read one or the other.
  write('.well-known/ard.json', resourceCatalog(skills))
  write('.well-known/ai-catalog.json', resourceCatalog(skills))
}

// The pages that sell Orbel are made of components, so their Markdown is read back from the HTML of the build.
function sitePages(config: SiteConfig): GuidePage[] {
  return config.pages
    .filter((page) => /^layout: page$/m.test(readFileSync(join(config.srcDir, page), 'utf8')) && !['index.md', 'docs.md', 'blog/index.md'].includes(page))
    .map((path) => {
      const source = readFileSync(join(config.srcDir, path), 'utf8')
      const body = fromHtml(readFileSync(join(config.outDir, path.replace(/md$/, 'html')), 'utf8'), `${site}/${path.replace(/(index)?\.md$/, '')}`)

      return { path, body, title: field(source, 'title'), summary: field(source, 'description') }
    })
}

function siteSection(pages: GuidePage[]): string {
  return `\n## Orbel\n\n${pages.map(({ title, path, summary }) => `- [${title}](${markdownUrl(path)}): ${summary}`).join('\n')}\n`
}

function field(source: string, name: string): string {
  return source.match(new RegExp(`^${name}: (.+)$`, 'm'))?.[1] ?? ''
}

// The titles, texts, buttons, lists and tables of a built page, without its header and footer.
function fromHtml(html: string, address: string): string {
  const content = html.slice(html.indexOf('class="VPPage"'), html.indexOf('<footer'))
  const blocks = [...content.matchAll(/<(h1|h2|h3|p|li|dt|dd|summary|tr|pre|a(?= class="o-btn))\b[^>]*>([\s\S]*?)<\/\1>/g)]
  const marks: Record<string, string> = { h1: '# ', h2: '## ', h3: '### ', summary: '### ', li: '- ', tr: '- ' }

  return `${blocks
    .map(([block, tag, inner]) => [marks[tag] ?? '', tag === 'pre' ? codeOf(inner) : plain(tag === 'dt' ? `<strong>${inner}</strong>` : tag === 'a' ? block : inner, address)])
    .filter(([, text]) => text.length > 1) // The letters of a drawing say nothing alone.
    .map(([mark, text]) => mark + text)
    .join('\n\n')
    .replace(/(\n- .*)\n(?=\n- )/g, '$1')}\n`
}

// The code of a sample, whose lines and spaces matter.
function codeOf(html: string): string {
  return `\`\`\`\n${html.replace(/<[^>]+>/g, '').replaceAll(/&(lt|#x3C);/g, '<').replaceAll('&gt;', '>').replaceAll(/&(amp|#x26);/g, '&').trimEnd()}\n\`\`\``
}

function plain(html: string, address: string): string {
  return html
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, text) => `[${text}](${new URL(href, address)})`)
    .replace(/<strong[^>]*>/g, ' **')
    .replaceAll('</strong>', '**')
    .replace(/<\/t[dh]>\s*(?=<t)/g, ' | ')
    .replace(/<br[^>]*>/g, ' ')
    .replace(/<\/h[23]>\s*(?=<)/g, ': ')
    .replaceAll('</p>', ' ')
    .replaceAll(')[', ') [')
    .replace(/<[^>]+>/g, '')
    .replaceAll('&#39;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ')
    .trim()
}

// The Markdown file of a page: `php/4.x/routes.md` is served at `/php/4.x/routes.md`, next to `/php/4.x/routes`.
export function markdownUrl(page: string): string {
  return `${site}/${page}`
}

// The first sentences of a page, at least 80 characters, for its description; undefined for a page made of a component.
export function opening(source: string): string | undefined {
  const words = paragraph(source)?.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replaceAll('`', '')

  return (words?.match(/^.{80,}?[.:](?=\s|$)/)?.[0] ?? words)?.replace(/:$/, '.')
}

// The source without its front matter, with links that an agent can open from anywhere.
function toMarkdown(page: string, source: string, pages: string[]): string {
  const body = withoutFrontMatter(source).replace(/\]\(((?:\.{0,2}\/)[^)#\s]*)(#[^)\s]*)?\)/g, (link, path, anchor = '') => {
    const target = posix.join('/', path.startsWith('/') ? '' : posix.dirname(page), path).slice(1)
    const file = [`${target}.md`, `${target}index.md`].find((candidate) => pages.includes(candidate))

    return file ? `](${markdownUrl(file)}${anchor})` : link
  })

  const text = `${body.trim()}\n`

  return isPreviewPage(page) ? text.replace('\n\n', `\n\n> **${previewNote.title}** ${previewNote.text}\n\n`) : text
}

function withoutFrontMatter(source: string): string {
  return source.replace(/^---\n[\s\S]*?\n---\n/, '')
}

function paragraph(source: string): string | undefined {
  return withoutFrontMatter(source)
    .split('\n\n')
    .map((block) => block.trim())
    .find((block) => block && !block.startsWith('#') && !block.startsWith('<') && !block.startsWith('>'))
    ?.replaceAll('\n', ' ')
}

// The pages of a guide in the order of its sidebar. The title is the one of the page: the sidebar names two pages
// "Getting started".
function guidePages(config: SiteConfig, base: string, read: (page: string) => string): GuidePage[] {
  const sidebar = config.site.themeConfig.sidebar as Record<string, DefaultTheme.SidebarItem[]>

  return sidebar[base]
    .flatMap((section) => section.items ?? [])
    .filter((entry) => entry.link?.startsWith(base))
    .map(({ link }) => {
      const path = `${link!.slice(1)}.md`
      const body = read(path)

      return { path, body, title: body.split('\n')[0].replace(/^# /, ''), summary: paragraph(body) ?? '' }
    })
}

function guideSection({ name, pages }: { name: string; pages: GuidePage[] }): string {
  const links = pages.map(({ title, path, summary }) => `- [${title}](${markdownUrl(path)}): ${summary}`)

  return `\n## ${name} guide\n\n${links.join('\n')}\n`
}

async function blogSection(): Promise<string> {
  const links = (await publishedPosts()).map(({ url, frontmatter }) =>
    `- [${frontmatter.title}](${markdownUrl(`${url.slice(1)}.md`)}) (${new Date(frontmatter.date).toISOString().slice(0, 10)}): ${frontmatter.description}`)

  return `## Blog\n\n${links.join('\n') || 'There is no article yet.'}\n`
}

function readSkills(folder: string): Skill[] {
  if (!existsSync(folder)) return []

  return readdirSync(folder, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => {
    const source = readFileSync(join(folder, name, 'SKILL.md'))
    const title = source.toString().match(/^# (.+)$/m)?.[1]
    const description = source.toString().match(/^description: (.+)$/m)?.[1]

    if (!title || !description) throw new Error(`The skill ${name} needs a title and a description.`)

    return {
      name,
      title,
      description,
      url: `/.well-known/agent-skills/${name}/SKILL.md`,
      digest: `sha256:${createHash('sha256').update(source).digest('hex')}`,
    }
  })
}

// The index of https://github.com/cloudflare/agent-skills-discovery-rfc, version 0.2.0.
function skillIndex(skills: Skill[]): string {
  return json({
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    skills: skills.map(({ name, description, url, digest }) => ({ name, type: 'skill-md', description, url, digest })),
  })
}

// The catalog of https://agenticresourcediscovery.org, version 0.9. An MCP server or an API of the site would go here.
function resourceCatalog(skills: Skill[]): string {
  return json({
    specVersion: '0.9',
    host: { displayName: 'Orbel', identifier: new URL(site).hostname },
    entries: skills.map(({ name, title, description, url }) => ({
      identifier: `urn:air:${new URL(site).hostname}:${name}:skill`,
      displayName: title,
      description,
      type: 'application/ai-skill',
      url: `${site}${url}`,
    })),
  })
}

function json(value: object): string {
  return `${JSON.stringify(value, null, 2)}\n`
}
