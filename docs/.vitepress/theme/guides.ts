// The guides of the site, one per language, and how a reader moves between them.

// Each guide with its versions, newest first. A version is a branch of the framework (2.x, 3.x), never a minor.
export const guides = {
  php: { name: 'PHP', versions: ['4.x', '3.x', '2.x', '1.x'] },
  go: { name: 'Go', versions: ['2.x', '1.x'] },
  rust: { name: 'Rust', versions: ['1.x'] },
  node: { name: 'Node.js', versions: ['1.x'] },
  kotlin: { name: 'Kotlin', versions: ['0.x'] },
} as const

export type GuideLanguage = keyof typeof guides

// The version a reader opens first: the newest one.
export function latest(language: GuideLanguage): string {
  return guides[language].versions[0]
}

// Whether a path, such as `php/3.x/routing.md`, is a page of a guide.
export function isGuidePage(path: string): boolean {
  return path.split('/')[0] in guides
}

// The pages that carry another name in a guide than in the others; every other page has the same name in all of them.
// A subject that Kotlin does not cover yet leads to its releases, which list what is missing. The background jobs of Node.js
// lead to the responses of the others, which say how to answer before a long work ends.
const php2 = {
  handlers: 'controllers',
  services: 'repositories',
  tables: 'repositories',
  layers: 'structure',
  idempotency: 'http',
  jobs: 'responses',
}
const names: Record<string, Record<string, string>> = {
  'php/4.x': {
    handlers: 'controllers',
    services: 'tables',
    repositories: 'tables',
    resources: 'first-endpoint',
    jobs: 'responses',
  },
  'php/3.x': {
    handlers: 'controllers',
    services: 'tables',
    repositories: 'tables',
    resources: 'first-endpoint',
    jobs: 'responses',
  },
  'php/2.x': php2,
  'php/1.x': php2,
  'go/2.x': {
    controllers: 'handlers',
    services: 'tables',
    repositories: 'tables',
    resources: 'first-endpoint',
    jobs: 'responses',
  },
  'go/1.x': {
    controllers: 'handlers',
    repositories: 'services',
    tables: 'services',
    layers: 'structure',
    idempotency: 'http',
    jobs: 'responses',
  },
  'rust/1.x': {
    controllers: 'handlers',
    services: 'tables',
    repositories: 'tables',
    resources: 'first-endpoint',
    jobs: 'responses',
  },
  'node/1.x': { handlers: 'controllers', services: 'tables', repositories: 'tables', resources: 'first-endpoint' },
  'kotlin/0.x': {
    handlers: 'controllers',
    services: 'tables',
    repositories: 'tables',
    resources: 'first-endpoint',
    uploads: 'releases',
    mcp: 'releases',
    jobs: 'releases',
  },
}

// The page of a guide, such as `php/3.x`, that covers the subject of a page of another guide.
export function pageIn(guide: string, page: string): string {
  return names[guide]?.[page] ?? page
}
