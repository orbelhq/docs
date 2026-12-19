import { createContentLoader } from 'vitepress'

export interface Post {
  title: string
  url: string
  date: string
  category: string
  excerpt: string
}

declare const data: Post[]
export { data }

// Every post of docs/blog, newest first.
export default createContentLoader('blog/*.md', {
  transform: (pages) =>
    pages
      .filter((page) => page.frontmatter.date)
      .map((page) => ({
        title: page.frontmatter.title,
        url: page.url,
        date: new Date(page.frontmatter.date).toISOString(),
        category: page.frontmatter.category,
        excerpt: page.frontmatter.description,
      }))
      .sort((a, b) => b.date.localeCompare(a.date)),
})
