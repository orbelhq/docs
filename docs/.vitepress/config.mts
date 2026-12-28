import { defineConfig } from 'vitepress'
import { writeAgentFiles } from './agents'
import { drafts, site, writeFeed } from './blog'
import { describePage, newestPages, pageTags } from './seo'
import { guides, latest, type GuideLanguage } from './theme/guides'

// The sidebar of one guide. Its sections fold; the section of the open page unfolds.
// The pages that differ between the guides are passed in: PHP, Node.js and Kotlin have controllers, Go and Rust handlers,
// then all have tables, in place of the services of Go 1.x and of the repositories of PHP until 2.x. Node.js alone has
// `jobs`. `missing` names the pages that a guide does not have yet; a section left without a page is not shown.
const sidebar = (base: string, language: Guide) =>
  sections(base, language)
    .map((section) => ({
      ...section,
      collapsed: true,
      items: section.items.filter(({ link }) => !language.missing?.some((page) => link === `${base}/${page}`)),
    }))
    .filter(({ items }) => items.length > 0)

const sections = (base: string, language: Guide) => [
  {
    text: 'Prologue',
    items: [
      { text: 'Releases', link: `${base}/releases` },
      { text: 'Upgrade guide', link: `${base}/upgrading` },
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
      ...(language.jobs ? [language.jobs] : []),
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
      ...language.models,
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
type Guide = { controllers: Item; models: Item[]; repository: string; branch: string; jobs?: Item; missing?: string[] }

// The guide of one version of the PHP framework, read from its branch: a new version copies the folder of the last.
const guide = (base: string, branch: string, models: Item[]) =>
  sidebar(base, {
    controllers: { text: 'Controllers', link: `${base}/controllers` },
    models,
    repository: 'php-framework',
    branch,
  })

// The pages of the models of PHP until 2.x.
const repositories = (base: string): Item[] => [
  { text: 'Models and repositories', link: `${base}/repositories` },
  { text: 'Resources', link: `${base}/resources` },
]

// The guide of one version of the Go framework, read from its branch.
const goGuide = (base: string, branch: string, models: Item[]) =>
  sidebar(base, {
    controllers: { text: 'Handlers', link: `${base}/handlers` },
    models,
    repository: 'go-framework',
    branch,
  })

// The guide of one version of the Rust framework, read from its branch.
const rustGuide = (base: string, branch: string) =>
  sidebar(base, {
    controllers: { text: 'Handlers', link: `${base}/handlers` },
    models: tables(base),
    repository: 'rust-framework',
    branch,
  })

// The guide of one version of the Node.js framework, read from its branch.
const nodeGuide = (base: string, branch: string) =>
  sidebar(base, {
    controllers: { text: 'Controllers', link: `${base}/controllers` },
    models: tables(base),
    repository: 'node-framework',
    branch,
    jobs: { text: 'Background jobs', link: `${base}/jobs` },
  })

// The guide of one version of the Kotlin framework, read from its branch.
const kotlinGuide = (base: string, branch: string) =>
  sidebar(base, {
    controllers: { text: 'Controllers', link: `${base}/controllers` },
    models: tables(base),
    repository: 'kotlin-framework',
    branch,
    missing: ['uploads', 'mcp'],
  })

// The pages of the models since PHP 3.x and Go 2.x, and from the first version of Rust, Node.js and Kotlin.
const tables = (base: string): Item[] => [
  { text: 'Models and tables', link: `${base}/tables` },
  { text: 'Domains in layers', link: `${base}/layers` },
  { text: 'Idempotent requests', link: `${base}/idempotency` },
]

export default defineConfig({
  title: 'Orbel',
  description: 'Orbel is an open source, API-first framework for JSON APIs in production, in PHP, Go, Rust and Node.js, with Kotlin as a release candidate. Write a route and its rules: validation, versions, OpenAPI and MCP come with it.',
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
          { text: 'Capsule', link: `/php/${latest('php')}/docker` },
          { text: 'Station', link: 'https://github.com/orbelhq/station/releases' },
          { text: 'CLI', link: 'https://github.com/orbelhq/cli' },
        ],
      },
      { text: 'Docs', link: '/docs', activeMatch: `^/(docs|(${Object.keys(guides).join('|')})/)` },
      { text: 'Blog', link: '/blog/', activeMatch: '^/blog/' },
      {
        text: 'Community',
        items: [
          { text: 'GitHub', link: 'https://github.com/orbelhq' },
          { text: 'Contributing', link: 'https://github.com/orbelhq/php-framework/blob/4.x/CONTRIBUTING.md' },
          { text: 'Code of conduct', link: 'https://github.com/orbelhq/.github/blob/main/CODE_OF_CONDUCT.md' },
        ],
      },
    ],
    sidebar: {
      '/php/4.x/': guide('/php/4.x', '4.x', tables('/php/4.x')),
      '/php/3.x/': guide('/php/3.x', '3.x', tables('/php/3.x')),
      '/php/2.x/': guide('/php/2.x', '2.x', repositories('/php/2.x')),
      '/php/1.x/': guide('/php/1.x', '1.x', repositories('/php/1.x')),
      '/go/2.x/': goGuide('/go/2.x', '2.x', tables('/go/2.x')),
      '/go/1.x/': goGuide('/go/1.x', '1.x', [
        { text: 'Services and tables', link: '/go/1.x/services' },
        { text: 'Resources', link: '/go/1.x/resources' },
      ]),
      '/rust/1.x/': rustGuide('/rust/1.x', '1.x'),
      '/node/1.x/': nodeGuide('/node/1.x', '1.x'),
      '/kotlin/0.x/': kotlinGuide('/kotlin/0.x', '0.x'),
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
