// The guides of the site, one per language, and how a reader moves between them.

type Guide = { name: string; versions: string[] }

// Each guide with its versions, newest first. A version is a branch of the framework, never a minor.
export const guides = {
  php: { name: 'PHP', versions: ['4.x'] },
  go: { name: 'Go', versions: ['4.x'] },
  rust: { name: 'Rust', versions: ['4.x'] },
  node: { name: 'Node.js', versions: ['4.x'] },
  kotlin: { name: 'Kotlin', versions: ['4.x'] },
} satisfies Record<string, Guide>

// The version that is written before it is released. Empty it on the day of the release.
const preview = '4.x'

// What its page about installing says first, on the site and in the Markdown that AI agents read. The other pages do not
// repeat it.
export const previewNote = {
  title: 'Orbel 4.0 is in development.',
  text: 'You cannot install it yet, and details can still change.',
}

// The page that opens a guide.
export const firstPage = 'introduction'

// The pages of a guide, in the order of its sidebar. The five guides have the same ones.
const chapters = [
  { text: 'Get started', pages: { introduction: 'Introduction', structure: 'Read a project', 'command-line': 'The command line' } },
  { text: 'The business', pages: { 'write-a-rule': 'Write a rule', actions: 'Write an action', events: 'Events and schedules' } },
  { text: 'The API', pages: { routes: 'Declare a route' } },
]

// The sidebar of a guide, such as `/php/4.x/`.
export function sidebarOf(base: string) {
  return chapters.map(({ text, pages }) => ({
    text,
    collapsed: false,
    items: Object.entries(pages).map(([page, title]) => ({ text: title, link: `${base}${page}` })),
  }))
}

export type GuideLanguage = keyof typeof guides

// The version a reader opens first: the newest one.
export function latest(language: GuideLanguage): string {
  return guides[language].versions[0]
}

// Whether a path, such as `php/4.x/routes.md`, is a page of a guide. Every other page is the site, with its own header
// and footer: `/docs`, which leads to the guides, and `/php/`, which presents Orbel for PHP, are two of them.
export function isGuidePage(path: string): boolean {
  const [language, , page] = path.split('/')

  return language in guides && Boolean(page)
}

// Whether a page tells how to install a version that is not released.
export function isPreviewPage(path: string): boolean {
  const [, version, page] = path.split('/')

  return isGuidePage(path) && version === preview && page.startsWith('command-line')
}

// The pages that carry another name in a guide than in the others, by guide, such as `php/4.x`; every other page has the
// same name in all of them.
const names: Record<string, Record<string, string>> = {}

// The page of a guide, such as `php/4.x`, that covers the subject of a page of another guide.
export function pageIn(guide: string, page: string): string {
  return names[guide]?.[page] ?? page
}
