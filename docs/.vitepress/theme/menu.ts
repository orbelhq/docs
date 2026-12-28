// The menu of the site. What Orbel makes opens in one click; the rest is grouped by the reason a visitor comes: for a
// company, or to meet the people around Orbel. Each page has one place. The header and the footer read it.
export const products = [
  { name: 'Framework', link: '/framework' },
  { name: 'Cloud', link: '/cloud' },
]

export const groups = [
  {
    name: 'Companies',
    items: [
      { name: 'Your first project', text: 'Build it with us', link: '/companies' },
      { name: 'Training', text: 'For your team, coming next', link: '/training' },
      { name: 'Partners', text: 'For agencies and studios', link: '/partners' },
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
