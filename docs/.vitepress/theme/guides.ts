// How a reader moves between the guides of the site, one per language.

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
