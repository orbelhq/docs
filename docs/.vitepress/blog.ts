// The blog at build time: which posts are drafts, the RSS feed, and the tags that preview a page when it is shared.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createContentLoader, type ContentData, type HeadConfig, type SiteConfig, type TransformContext } from 'vitepress'

export const site = 'https://orbelhq.com'
export const defaultAuthor = 'The Orbel team'

const blogFolder = fileURLToPath(new URL('../blog', import.meta.url))

// The posts whose front matter says `draft: true`: `npm run dev` shows them, the published site leaves them out.
export function drafts(): string[] {
  return readdirSync(blogFolder)
    .filter((file) => file.endsWith('.md'))
    .filter((file) => /^draft:\s*true\s*$/m.test(frontMatter(readFileSync(join(blogFolder, file), 'utf8'))))
    .map((file) => `blog/${file}`)
}

function frontMatter(source: string): string {
  return source.startsWith('---') ? source.split('---')[1] : ''
}

// Every published post, newest first.
export async function publishedPosts(): Promise<ContentData[]> {
  return (await createContentLoader('blog/*.md').load())
    .filter((post) => post.frontmatter.date && !post.frontmatter.draft)
    .sort((a, b) => new Date(b.frontmatter.date).getTime() - new Date(a.frontmatter.date).getTime())
}

// Writes blog/feed.xml (RSS 2.0) with every published post, newest first.
export async function writeFeed(config: SiteConfig): Promise<void> {
  const items = (await publishedPosts()).map((post) => {
    const url = `${site}${post.url}`

    return [
      '    <item>',
      `      <title>${escape(post.frontmatter.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid>${url}</guid>`,
      `      <pubDate>${new Date(post.frontmatter.date).toUTCString()}</pubDate>`,
      `      <category>${escape(post.frontmatter.category ?? '')}</category>`,
      `      <dc:creator>${escape(post.frontmatter.author ?? defaultAuthor)}</dc:creator>`,
      `      <description>${escape(post.frontmatter.description ?? '')}</description>`,
      '    </item>',
    ].join('\n')
  })

  writeFileSync(
    join(config.outDir, 'blog', 'feed.xml'),
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
      '  <channel>',
      '    <title>Orbel blog</title>',
      `    <link>${site}/blog/</link>`,
      `    <atom:link href="${site}/blog/feed.xml" rel="self" type="application/rss+xml" />`,
      '    <description>Releases, guides and what we are building next.</description>',
      '    <language>en</language>',
      ...items,
      '  </channel>',
      '</rss>',
      '',
    ].join('\n'),
  )
}

// The Open Graph and Twitter tags of a page, so a shared link shows its own title and summary, its canonical URL and
// its Markdown version for AI agents.
export function previewTags({ pageData, siteConfig }: TransformContext): HeadConfig[] {
  const path = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
  const title = pageData.frontmatter.title ?? pageData.title ?? siteConfig.site.title
  const description = pageData.frontmatter.description ?? (pageData.description || siteConfig.site.description)
  const isPost = pageData.relativePath.startsWith('blog/') && pageData.frontmatter.date
  const tags: HeadConfig[] = [
    ['meta', { property: 'og:site_name', content: 'Orbel' }],
    ['meta', { property: 'og:type', content: isPost ? 'article' : 'website' }],
    ['meta', { property: 'og:title', content: title }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { property: 'og:url', content: `${site}/${path}` }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
    ['meta', { name: 'twitter:title', content: title }],
    ['meta', { name: 'twitter:description', content: description }],
    ['link', { rel: 'alternate', type: 'application/rss+xml', title: 'Orbel blog', href: '/blog/feed.xml' }],
  ]

  if (!pageData.isNotFound) {
    tags.push(
      ['link', { rel: 'canonical', href: `${site}/${path}` }],
      ['link', { rel: 'alternate', type: 'text/markdown', href: `/${pageData.relativePath}` }],
    )
  }

  if (isPost) {
    tags.push(
      ['meta', { property: 'article:published_time', content: new Date(pageData.frontmatter.date).toISOString() }],
      ['meta', { name: 'author', content: pageData.frontmatter.author ?? defaultAuthor }],
    )
  }

  return tags
}

function escape(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}
