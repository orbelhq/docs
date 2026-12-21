// The guides of the site, one per language, and how a reader moves between them.

export const guideLanguages = ['php', 'go'] as const

export type GuideLanguage = (typeof guideLanguages)[number]

// The pages that carry another name in the other guide; every other page has the same name in both.
const counterparts: Record<string, string> = {
  controllers: 'handlers',
  handlers: 'controllers',
  repositories: 'services',
  services: 'repositories',
}

const storageKey = 'orbel-guide'

// The page of another guide that covers the same subject.
export function counterpart(page: string): string {
  return counterparts[page] ?? page
}

// Keeps the language of the guide the reader opened last, so "Docs" brings them back to it.
export function remember(language: string): void {
  if ((guideLanguages as readonly string[]).includes(language)) {
    localStorage.setItem(storageKey, language)
  }
}

// The language of the guide the reader opened last, PHP for a first visit.
export function lastLanguage(): GuideLanguage {
  const stored = localStorage.getItem(storageKey)

  return guideLanguages.find((language) => language === stored) ?? 'php'
}
