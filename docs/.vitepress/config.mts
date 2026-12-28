import { defineConfig, type HeadConfig } from 'vitepress'
import { writeAgentFiles } from './agents'
import { drafts, site, writeFeed } from './blog'
import { codeTheme } from './code-theme'
import { describePage, newestPages, pageTags } from './seo'
import { guides, isGuidePage, latest, sidebarOf, type GuideLanguage } from './theme/guides'

export default defineConfig({
  title: 'Orbel',
  description: 'Orbel is an open source, API-first framework for JSON APIs in production, in PHP, Go, Rust, Node.js and Kotlin. Write a route and its rules: validation, versions, OpenAPI and MCP come with it.',
  base: '/',
  cleanUrls: true,
  lastUpdated: true,
  // A draft is left out of the published site; `npm run dev` shows it.
  srcExclude: ['README.md', ...(process.argv.includes('dev') ? [] : drafts())],
  sitemap: { hostname: site, transformItems: newestPages },
  // The site has its own header: the navigation of VitePress is the one of the documentation.
  transformPageData(page, context) {
    page.frontmatter.navbar ??= isGuidePage(page.relativePath)
    return describePage(page, context)
  },
  // The site is always light, from its first paint; see theme/appearance.ts.
  transformHead: (context) => [
    ...(isGuidePage(context.pageData.relativePath) ? [] : [['script', {}, "document.documentElement.classList.remove('dark')"] as HeadConfig]),
    ...pageTags(context),
  ],
  async buildEnd(config) {
    await writeFeed(config)
    await writeAgentFiles(config)
  },
  markdown: { theme: codeTheme, container: { infoLabel: 'To know', tipLabel: 'Good idea', warningLabel: 'Take care', dangerLabel: 'Danger' } },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
    ['link', { rel: 'ai-catalog', href: '/.well-known/ard.json' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400..700&family=Geist+Mono:wght@400..600&display=swap' }],
  ],
  themeConfig: {
    logo: { light: '/docs-light.svg', dark: '/docs-dark.svg', alt: 'Orbel documentation' },
    logoLink: '/',
    siteTitle: false,
    nav: [{ text: 'All languages', link: '/docs' }, { text: 'Blog', link: '/blog/' }],
    sidebar: Object.fromEntries(Object.entries(guides).flatMap(([language, { versions }]) =>
      versions.map((version) => [`/${language}/${version}/`, sidebarOf(`/${language}/${version}/`)]))),
    socialLinks: [{ icon: 'github', link: 'https://github.com/orbelhq' }],
    search: {
      provider: 'local',
      options: {
        // Only the newest version of each guide is searched, so a result never opens an older version.
        _render(src, env, md) {
          const [language, version] = env.relativePath.split('/')

          return language in guides && version !== latest(language as GuideLanguage) ? '' : md.render(src, env)
        },
      },
    },
    lastUpdated: { formatOptions: { dateStyle: 'long' } },
    editLink: { pattern: 'https://github.com/orbelhq/docs/edit/main/docs/:path' },
    outline: { level: [2, 3], label: 'On this page' },
  },
})
