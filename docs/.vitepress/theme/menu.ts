// The menu of the site, by the reason a visitor comes: to see the products, for a company, or to learn. The header and
// the footer read it.
export const menu = [
  {
    name: 'Products',
    items: [
      { name: 'Framework', text: 'Build your API', link: '/framework' },
      { name: 'Cloud', text: 'Host it, coming next', link: '/cloud' },
    ],
  },
  {
    name: 'Companies',
    items: [
      { name: 'Work with us', text: 'A first project, together', link: '/companies' },
      { name: 'Partners', text: 'Build for your clients', link: '/partners' },
      { name: 'Hire', text: 'Find people who know Orbel', link: '/jobs' },
    ],
  },
  {
    name: 'Learn',
    items: [
      { name: 'Training', text: 'Courses, coming next', link: '/training' },
      { name: 'Events', text: 'Meet us, dates to come', link: '/events' },
      { name: 'Blog', text: 'What we build and learn', link: '/blog/' },
    ],
  },
]
