// The guides of the site, one per language, and how a reader moves between them.

// Each guide with its versions, newest first. A version is a branch of the framework (1.x, 2.x), never a minor.
export const guides = {
  php: { name: 'PHP', versions: ['2.x', '1.x'] },
  go: { name: 'Go', versions: ['1.x'] },
} as const

export type GuideLanguage = keyof typeof guides

// The version a reader opens first: the newest one.
export function latest(language: GuideLanguage): string {
  return guides[language].versions[0]
}

// The pages that carry another name in the other guide; every other page has the same name in both.
const counterparts: Record<string, string> = {
  controllers: 'handlers',
  handlers: 'controllers',
  repositories: 'services',
  services: 'repositories',
}

// The page of another guide that covers the same subject.
export function counterpart(page: string): string {
  return counterparts[page] ?? page
}
