import { defineConfig } from 'vitepress'

// The guide of one version of the PHP framework. A new version (main, then 1.x) copies its folder.
const guide = (base: string) => [
  {
    text: 'Getting started',
    collapsed: false,
    items: [
      { text: 'Installation', link: `${base}/installation` },
      { text: 'Your first endpoint', link: `${base}/first-endpoint` },
      { text: 'Project structure', link: `${base}/structure` },
      { text: 'Configuration', link: `${base}/configuration` },
    ],
  },
  {
    text: 'The API contract',
    collapsed: true,
    items: [
      { text: 'Routing', link: `${base}/routing` },
      { text: 'Versioning', link: `${base}/versioning` },
      { text: 'Validation', link: `${base}/validation` },
      { text: 'Controllers', link: `${base}/controllers` },
      { text: 'Responses and errors', link: `${base}/responses` },
      { text: 'HTTP behavior', link: `${base}/http` },
      { text: 'OpenAPI', link: `${base}/openapi` },
    ],
  },
  {
    text: 'Data',
    collapsed: true,
    items: [
      { text: 'Resources in one line', link: `${base}/resources` },
      { text: 'Models and repositories', link: `${base}/repositories` },
      { text: 'Database', link: `${base}/database` },
      { text: 'File uploads', link: `${base}/uploads` },
    ],
  },
  {
    text: 'Services',
    collapsed: true,
    items: [
      { text: 'Middleware', link: `${base}/middleware` },
      { text: 'Cache', link: `${base}/cache` },
      { text: 'Sessions', link: `${base}/sessions` },
      { text: 'Rate limiting', link: `${base}/rate-limiting` },
      { text: 'CORS', link: `${base}/cors` },
      { text: 'Logging', link: `${base}/logging` },
    ],
  },
  {
    text: 'AI',
    collapsed: true,
    items: [
      { text: 'AI coding agents', link: `${base}/ai-agents` },
      { text: 'MCP', link: `${base}/mcp` },
    ],
  },
  {
    text: 'Tooling',
    collapsed: true,
    items: [
      { text: 'Command line', link: `${base}/command-line` },
      { text: 'Testing', link: `${base}/testing` },
      { text: 'Docker with Capsule', link: `${base}/docker` },
      { text: 'Releases and upgrades', link: `${base}/releases` },
    ],
  },
]

// The guide of one version of the Go framework.
const goGuide = (base: string) => [
  {
    text: 'Getting started',
    collapsed: false,
    items: [
      { text: 'Installation', link: `${base}/installation` },
      { text: 'Your first endpoint', link: `${base}/first-endpoint` },
      { text: 'Project structure', link: `${base}/structure` },
      { text: 'Configuration', link: `${base}/configuration` },
    ],
  },
  {
    text: 'The API contract',
    collapsed: true,
    items: [
      { text: 'Routing', link: `${base}/routing` },
      { text: 'Versioning', link: `${base}/versioning` },
      { text: 'Validation', link: `${base}/validation` },
      { text: 'Handlers', link: `${base}/handlers` },
      { text: 'Responses and errors', link: `${base}/responses` },
      { text: 'HTTP behavior', link: `${base}/http` },
      { text: 'OpenAPI', link: `${base}/openapi` },
    ],
  },
  {
    text: 'Data',
    collapsed: true,
    items: [
      { text: 'Resources in one command', link: `${base}/resources` },
      { text: 'Services and tables', link: `${base}/services` },
      { text: 'Database', link: `${base}/database` },
      { text: 'File uploads', link: `${base}/uploads` },
    ],
  },
  {
    text: 'Services',
    collapsed: true,
    items: [
      { text: 'Middleware', link: `${base}/middleware` },
      { text: 'Cache', link: `${base}/cache` },
      { text: 'Sessions', link: `${base}/sessions` },
      { text: 'Rate limiting', link: `${base}/rate-limiting` },
      { text: 'CORS', link: `${base}/cors` },
      { text: 'Logging', link: `${base}/logging` },
    ],
  },
  {
    text: 'AI',
    collapsed: true,
    items: [
      { text: 'AI coding agents', link: `${base}/ai-agents` },
      { text: 'MCP', link: `${base}/mcp` },
    ],
  },
  {
    text: 'Tooling',
    collapsed: true,
    items: [
      { text: 'Command line', link: `${base}/command-line` },
      { text: 'Testing', link: `${base}/testing` },
      { text: 'Docker', link: `${base}/docker` },
      { text: 'Releases and upgrades', link: `${base}/releases` },
    ],
  },
]

export default defineConfig({
  title: 'Orbel',
  description: 'Ship APIs at the speed of thought: a lightweight, AI-friendly, API-first framework.',
  base: '/',
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: ['README.md'],
  markdown: { theme: { light: 'github-light', dark: 'github-dark' } },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap' }],
  ],
  themeConfig: {
    logo: { light: '/logo-light.svg', dark: '/logo-dark.svg', alt: 'Orbel' },
    siteTitle: false,
    nav: [
      { text: 'Framework', link: '/#framework' },
      {
        text: 'Products',
        items: [
          { text: 'Capsule', link: '/php/1.x/docker' },
          { text: 'Station', link: 'https://github.com/orbelhq/station/releases' },
          { text: 'CLI', link: 'https://github.com/orbelhq/cli' },
        ],
      },
      { text: 'Docs', link: '/php/1.x/installation', activeMatch: '^/(php|go)/' },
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
    sidebar: { '/php/1.x/': guide('/php/1.x'), '/go/1.x/': goGuide('/go/1.x') },
    socialLinks: [{ icon: 'github', link: 'https://github.com/orbelhq' }],
    search: { provider: 'local' },
    lastUpdated: { formatOptions: { dateStyle: 'long' } },
    editLink: { pattern: 'https://github.com/orbelhq/docs/edit/main/docs/:path' },
    outline: { level: [2, 3], label: 'On this page' },
  },
})
