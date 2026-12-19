import { defineConfig } from 'vitepress'

const guide = [
  {
    text: 'Getting started',
    items: [
      { text: 'Installation', link: '/guide/installation' },
      { text: 'Your first endpoint', link: '/guide/first-endpoint' },
      { text: 'Project structure', link: '/guide/structure' },
      { text: 'Configuration', link: '/guide/configuration' },
    ],
  },
  {
    text: 'The API contract',
    items: [
      { text: 'Routing', link: '/guide/routing' },
      { text: 'Versioning', link: '/guide/versioning' },
      { text: 'Validation', link: '/guide/validation' },
      { text: 'Controllers', link: '/guide/controllers' },
      { text: 'Responses and errors', link: '/guide/responses' },
      { text: 'OpenAPI', link: '/guide/openapi' },
    ],
  },
  {
    text: 'Data',
    items: [
      { text: 'Resources in one line', link: '/guide/resources' },
      { text: 'Models and repositories', link: '/guide/repositories' },
      { text: 'Database', link: '/guide/database' },
    ],
  },
  {
    text: 'Services',
    items: [
      { text: 'Middleware', link: '/guide/middleware' },
      { text: 'Cache', link: '/guide/cache' },
      { text: 'Sessions', link: '/guide/sessions' },
      { text: 'Rate limiting', link: '/guide/rate-limiting' },
      { text: 'CORS', link: '/guide/cors' },
    ],
  },
  {
    text: 'AI',
    items: [
      { text: 'AI coding agents', link: '/guide/ai-agents' },
      { text: 'MCP', link: '/guide/mcp' },
    ],
  },
  {
    text: 'Tooling',
    items: [
      { text: 'Command line', link: '/guide/command-line' },
      { text: 'Testing', link: '/guide/testing' },
      { text: 'Docker with Capsule', link: '/guide/docker' },
      { text: 'Releases and upgrades', link: '/guide/releases' },
    ],
  },
]

export default defineConfig({
  title: 'Orbel',
  description: 'Ship APIs at the speed of thought: a lightweight, AI-friendly, API-first framework.',
  base: '/docs/',
  cleanUrls: true,
  lastUpdated: true,
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/docs/favicon.svg' }]],
  themeConfig: {
    logo: { light: '/logo-light.svg', dark: '/logo-dark.svg', alt: 'Orbel' },
    siteTitle: false,
    nav: [
      { text: 'Guide', link: '/guide/installation' },
      { text: 'llms.txt', link: '/llms.txt', target: '_blank' },
      { text: 'v0.3', items: [{ text: 'Changelog', link: 'https://github.com/orbelhq/php-framework/blob/0.x/CHANGELOG.md' }] },
    ],
    sidebar: { '/guide/': guide },
    socialLinks: [{ icon: 'github', link: 'https://github.com/orbelhq' }],
    search: { provider: 'local' },
    editLink: { pattern: 'https://github.com/orbelhq/docs/edit/main/docs/:path' },
    outline: [2, 3],
    footer: { message: 'Released under the MIT License.' },
  },
})
