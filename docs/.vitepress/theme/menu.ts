import { languagePages } from './languages'

type Group = { name: string; items: { name: string; text?: string; link: string }[] }

// The menu of the site, grouped by the reason a visitor comes: the framework, in the language of their team, a company, or
// the people around Orbel. Each page has one place. The header and the footer read it.
export const framework: Group = {
  name: 'Framework',
  items: [
    { name: 'Overview', text: 'What Orbel does for you', link: '/framework' },
    ...languagePages.map(({ name, link }) => ({ name, link })),
  ],
}

export const cloud = { name: 'Cloud', link: '/cloud' }

export const groups: Group[] = [
  {
    name: 'Companies',
    items: [
      { name: 'Your first project', text: 'Build it with us', link: '/companies' },
      { name: 'Training', text: 'For your team, coming next', link: '/training' },
      { name: 'Partners', text: 'Find a team, or join us', link: '/partners' },
    ],
  },
  {
    name: 'Community',
    items: [
      { name: 'Blog', text: 'What we build and learn', link: '/blog/' },
      { name: 'Events', text: 'Meet us, dates to come', link: '/events' },
      { name: 'Jobs', text: 'Find one, or hire', link: '/jobs' },
    ],
  },
]
