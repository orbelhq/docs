// The guides of the site, one per language, and how a reader moves between them.

type Guide = { name: string; versions: string[] }

// Each guide with its versions, newest first. A version is a branch of the framework, never a minor. The list is empty
// until the first official version: a guide joins it here, with its sidebar in ../config.mts.
export const guides: Record<string, Guide> = {}

export type GuideLanguage = keyof typeof guides

// The version a reader opens first: the newest one.
export function latest(language: GuideLanguage): string {
  return guides[language].versions[0]
}

// Whether a path, such as `php/4.x/routing.md`, is a page of a guide.
export function isGuidePage(path: string): boolean {
  return path.split('/')[0] in guides
}

// Whether a page belongs to the documentation; every other page is the site, with its own header and footer.
export function isDocs(path: string): boolean {
  return path === 'docs.md' || isGuidePage(path)
}

// The pages that carry another name in a guide than in the others, by guide, such as `php/4.x`; every other page has the
// same name in all of them.
const names: Record<string, Record<string, string>> = {}

// The page of a guide, such as `php/4.x`, that covers the subject of a page of another guide.
export function pageIn(guide: string, page: string): string {
  return names[guide]?.[page] ?? page
}
