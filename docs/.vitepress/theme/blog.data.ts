import { createContentLoader } from 'vitepress'

export interface Post {
  title: string
  subject: string
  url: string
  date: string
  category: string
  excerpt: string
  author: string
}

declare const data: Post[]
export { data }

// Every post of docs/blog, newest first.
export default createContentLoader('blog/*.md', {
  transform: (pages) =>
    pages
      .filter((page) => page.frontmatter.date && !page.frontmatter.draft)
      .map((page) => ({
        title: page.frontmatter.title,
        subject: page.frontmatter.subject ?? page.frontmatter.category,
        url: page.url,
        date: new Date(page.frontmatter.date).toISOString(),
        category: page.frontmatter.category,
        excerpt: page.frontmatter.description,
        author: page.frontmatter.author ?? 'The Orbel team',
      }))
      .sort((a, b) => b.date.localeCompare(a.date)),
})
