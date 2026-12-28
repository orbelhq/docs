// What a search engine and a shared link show of each page: its title, description, preview tags and structured data.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { HeadConfig, PageData, SitemapItem, TransformContext, TransformPageContext } from 'vitepress'
import { opening } from './agents'
import { defaultAuthor, site } from './blog'
import { firstPage, guides, isGuidePage, latest, type GuideLanguage } from './theme/guides'
import { accounts } from './theme/social'

type Schema = Record<string, unknown>

const image = `${site}/og.png`
const organization: Schema = {
  '@type': 'Organization',
  name: 'Orbel',
  url: `${site}/`,
  logo: `${site}/apple-touch-icon.png`,
  sameAs: accounts.flatMap(({ link }) => link ?? []),
}

// A page without a description in its front matter is described by its first sentences, and the title of a guide page
// names its guide: each guide has a page "Routing".
export function describePage(page: PageData, { siteConfig }: TransformPageContext): void {
  const guide = guideOf(page.relativePath)

  page.description ||= opening(readFileSync(join(siteConfig.srcDir, page.filePath), 'utf8')) ?? ''
  if (guide) page.titleTemplate = `:title | Orbel for ${guide.name} ${guide.version}`
}

// Search engines are sent to the newest version of a guide, so the sitemap leaves the older ones out.
export function newestPages(items: SitemapItem[]): SitemapItem[] {
  return items.filter(({ url }) => !isOld(url))
}

export function pageTags({ pageData, siteConfig, title: fullTitle }: TransformContext): HeadConfig[] {
  if (pageData.isNotFound) return [['meta', { name: 'robots', content: 'noindex' }]]

  const { frontmatter, relativePath } = pageData
  const isPost = relativePath.startsWith('blog/') && frontmatter.date
  const title = isPost ? frontmatter.title : fullTitle
  const description = frontmatter.description ?? (pageData.description || siteConfig.site.description)
  const url = canonical(relativePath, siteConfig.pages)
  const tags: HeadConfig[] = [
    ['link', { rel: 'canonical', href: url }],
    ['link', { rel: 'alternate', type: 'text/markdown', href: `/${relativePath}` }],
    ['link', { rel: 'alternate', type: 'application/rss+xml', title: 'Orbel blog', href: '/blog/feed.xml' }],
    ['meta', { name: 'robots', content: 'max-image-preview:large' }],
    ['meta', { property: 'og:site_name', content: 'Orbel' }],
    ['meta', { property: 'og:locale', content: 'en_US' }],
    ['meta', { property: 'og:type', content: isPost ? 'article' : 'website' }],
    ['meta', { property: 'og:title', content: title }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { property: 'og:url', content: url }],
    ['meta', { property: 'og:image', content: image }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: 'Orbel: easy to build, hard to break' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
  ]

  if (isPost) {
    tags.push(
      ['meta', { property: 'article:published_time', content: new Date(frontmatter.date).toISOString() }],
      ['meta', { name: 'author', content: frontmatter.author ?? defaultAuthor }],
    )
  }

  const schemas = structuredData(pageData, { title: isPost ? title : pageData.title, description, url })

  if (schemas.length > 0) {
    const graph = JSON.stringify({ '@context': 'https://schema.org', '@graph': schemas }).replaceAll('<', '\\u003c')

    tags.push(['script', { type: 'application/ld+json' }, graph])
  }

  return tags
}

function structuredData({ frontmatter, relativePath }: PageData, page: { title: string; description: string; url: string }): Schema[] {
  const guide = guideOf(relativePath)
  const article = {
    headline: page.title,
    description: page.description,
    url: page.url,
    mainEntityOfPage: page.url,
    image,
    inLanguage: 'en',
    publisher: organization,
  }

  if (relativePath === 'index.md') {
    return [organization, { '@type': 'WebSite', name: 'Orbel', url: `${site}/`, description: page.description }]
  }

  if (guide) {
    const name = `Orbel for ${guide.name} ${guide.version}`

    return [
      { '@type': 'TechArticle', ...article, author: organization },
      breadcrumb([['Documentation', `${site}/docs`], [name, `${site}/${guide.folder}/${firstPage}`], [page.title, page.url]]),
    ]
  }

  if (relativePath.startsWith('blog/') && frontmatter.date) {
    const author = frontmatter.author ? { '@type': 'Person', name: frontmatter.author } : organization

    return [
      { '@type': 'BlogPosting', ...article, author, datePublished: new Date(frontmatter.date).toISOString() },
      breadcrumb([['Blog', `${site}/blog/`], [page.title, page.url]]),
    ]
  }

  return []
}

function breadcrumb(steps: [name: string, url: string][]): Schema {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: steps.map(([name, item], index) => ({ '@type': 'ListItem', position: index + 1, name, item })),
  }
}

// The address that search engines keep: a page of an older version gives way to the same page of the newest one.
function canonical(page: string, pages: string[]): string {
  const [language, , file] = page.split('/')
  const newest = isOld(page) ? `${language}/${latest(language as GuideLanguage)}/${file}` : page
  const kept = pages.includes(newest) ? newest : page

  return `${site}/${kept.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}`
}

function guideOf(page: string): { name: string; version: string; folder: string } | undefined {
  const [language, version] = page.split('/')

  return isGuidePage(page)
    ? { name: guides[language as GuideLanguage].name, version, folder: `${language}/${version}` }
    : undefined
}

function isOld(page: string): boolean {
  const [language, version] = page.split('/')

  return isGuidePage(page) && version !== latest(language as GuideLanguage)
}
