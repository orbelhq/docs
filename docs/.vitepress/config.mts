import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vitepress'
import { opening, writeAgentFiles } from './agents'
import { drafts, previewTags, site, writeFeed } from './blog'
import { guides, latest, type GuideLanguage } from './theme/guides'

// The sidebar of one guide. Its sections fold; the section of the open page unfolds.
// The pages that differ between the languages are passed in: the Go guide has handlers and services, the PHP guide
// controllers and repositories.
const sidebar = (base: string, language: { controllers: Item; models: Item; repository: string; branch: string }) =>
  sections(base, language).map((section) => ({ ...section, collapsed: true }))

const sections = (base: string, language: { controllers: Item; models: Item; repository: string; branch: string }) => [
  {
    text: 'Prologue',
    items: [
      { text: 'Releases and upgrades', link: `${base}/releases` },
      { text: 'Contribution guide', link: `https://github.com/orbelhq/${language.repository}/blob/${language.branch}/CONTRIBUTING.md` },
    ],
  },
  {
    text: 'Getting started',
    items: [
      { text: 'Installation', link: `${base}/installation` },
      { text: 'Configuration', link: `${base}/configuration` },
      { text: 'Directory structure', link: `${base}/structure` },
      { text: 'Your first endpoint', link: `${base}/first-endpoint` },
      { text: 'AI coding agents', link: `${base}/ai-agents` },
      { text: 'Docker', link: `${base}/docker` },
    ],
  },
  {
    text: 'The basics',
    items: [
      { text: 'Routing', link: `${base}/routing` },
      { text: 'Versioning', link: `${base}/versioning` },
      { text: 'Middleware', link: `${base}/middleware` },
      language.controllers,
      { text: 'Validation', link: `${base}/validation` },
      { text: 'Responses and errors', link: `${base}/responses` },
      { text: 'HTTP behavior', link: `${base}/http` },
      { text: 'Sessions', link: `${base}/sessions` },
      { text: 'Logging', link: `${base}/logging` },
    ],
  },
  {
    text: 'Digging deeper',
    items: [
      { text: 'Command line', link: `${base}/command-line` },
      { text: 'Cache', link: `${base}/cache` },
      { text: 'Rate limiting', link: `${base}/rate-limiting` },
      { text: 'CORS', link: `${base}/cors` },
      { text: 'File uploads', link: `${base}/uploads` },
      { text: 'OpenAPI', link: `${base}/openapi` },
    ],
  },
  {
    text: 'Database',
    items: [
      { text: 'Getting started', link: `${base}/database` },
      language.models,
      { text: 'Resources', link: `${base}/resources` },
    ],
  },
  {
    text: 'AI',
    items: [{ text: 'MCP', link: `${base}/mcp` }],
  },
  {
    text: 'Testing',
    items: [{ text: 'Getting started', link: `${base}/testing` }],
  },
]

type Item = { text: string; link: string }

// The guide of one version of the PHP framework, read from its branch: a new version copies the folder of the last.
const guide = (base: string, branch: string) =>
  sidebar(base, {
    controllers: { text: 'Controllers', link: `${base}/controllers` },
    models: { text: 'Models and repositories', link: `${base}/repositories` },
    repository: 'php-framework',
    branch,
  })

// The guide of one version of the Go framework.
const goGuide = (base: string) =>
  sidebar(base, {
    controllers: { text: 'Handlers', link: `${base}/handlers` },
    models: { text: 'Services and tables', link: `${base}/services` },
    repository: 'go-framework',
    branch: '1.x',
  })

export default defineConfig({
  title: 'Orbel',
  description: 'Ship APIs at the speed of thought: a lightweight, AI-friendly, API-first framework.',
  base: '/',
  cleanUrls: true,
  lastUpdated: true,
  // A draft is left out of the published site; `npm run dev` shows it.
  srcExclude: ['README.md', ...(process.argv.includes('dev') ? [] : drafts())],
  sitemap: { hostname: site },
  // A page without a description in its front matter is described by its first sentences.
  transformPageData(page, { siteConfig }) {
    page.description ||= opening(readFileSync(join(siteConfig.srcDir, page.filePath), 'utf8')) ?? ''
  },
  transformHead: previewTags,
  async buildEnd(config) {
    await writeFeed(config)
    await writeAgentFiles(config)
  },
  markdown: { theme: { light: 'github-light', dark: 'github-dark' }, lineNumbers: true },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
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
          { text: 'Capsule', link: `/php/${latest('php')}/docker` },
          { text: 'Station', link: 'https://github.com/orbelhq/station/releases' },
          { text: 'CLI', link: 'https://github.com/orbelhq/cli' },
        ],
      },
      { text: 'Docs', link: '/docs', activeMatch: '^/(docs|php/|go/)' },
      { text: 'Blog', link: '/blog/', activeMatch: '^/blog/' },
      {
        text: 'Community',
        items: [
          { text: 'GitHub', link: 'https://github.com/orbelhq' },
          { text: 'Contributing', link: 'https://github.com/orbelhq/php-framework/blob/1.x/CONTRIBUTING.md' },
          { text: 'Code of conduct', link: 'https://github.com/orbelhq/.github/blob/main/CODE_OF_CONDUCT.md' },
        ],
      },
    ],
    sidebar: {
      '/php/2.x/': guide('/php/2.x', '2.x'),
      '/php/1.x/': guide('/php/1.x', '1.x'),
      '/go/1.x/': goGuide('/go/1.x'),
    },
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
