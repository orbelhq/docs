import { defineConfig } from 'vitepress'
import { writeAgentFiles } from './agents'
import { drafts, site, writeFeed } from './blog'
import { describePage, newestPages, pageTags } from './seo'
import { guides, latest, type GuideLanguage } from './theme/guides'

export default defineConfig({
  title: 'Orbel',
  description: 'Orbel is an open source, API-first framework for JSON APIs in production, in PHP, Go, Rust, Node.js and Kotlin. Write a route and its rules: validation, versions, OpenAPI and MCP come with it.',
  base: '/',
  cleanUrls: true,
  lastUpdated: true,
  // A draft is left out of the published site; `npm run dev` shows it.
  srcExclude: ['README.md', ...(process.argv.includes('dev') ? [] : drafts())],
  sitemap: { hostname: site, transformItems: newestPages },
  transformPageData: describePage,
  transformHead: pageTags,
  async buildEnd(config) {
    await writeFeed(config)
    await writeAgentFiles(config)
  },
  markdown: { theme: { light: 'github-light', dark: 'github-dark' }, lineNumbers: true },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
    ['link', { rel: 'ai-catalog', href: '/.well-known/ard.json' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap' }],
  ],
  themeConfig: {
    logo: { light: '/logo-light.svg', dark: '/logo-dark.svg', alt: 'Orbel' },
    siteTitle: false,
    nav: [
      {
        text: 'Products',
        items: [
          { text: 'Capsule', link: 'https://github.com/orbelhq/capsule' },
          { text: 'Station', link: 'https://github.com/orbelhq/station/releases' },
          { text: 'CLI', link: 'https://github.com/orbelhq/cli' },
        ],
      },
      { text: 'Docs', link: '/docs', activeMatch: `^/(${['docs', ...Object.keys(guides).map((guide) => `${guide}/`)].join('|')})` },
      { text: 'Blog', link: '/blog/', activeMatch: '^/blog/' },
      {
        text: 'Community',
        items: [
          { text: 'GitHub', link: 'https://github.com/orbelhq' },
          { text: 'Contributing', link: 'https://github.com/orbelhq/php-framework/blob/HEAD/CONTRIBUTING.md' },
          { text: 'Code of conduct', link: 'https://github.com/orbelhq/.github/blob/main/CODE_OF_CONDUCT.md' },
        ],
      },
    ],
    sidebar: {},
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
