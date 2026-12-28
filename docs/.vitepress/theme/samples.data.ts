import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createMarkdownRenderer, type SiteConfig } from 'vitepress'
import { guides, latest, type GuideLanguage } from './guides'

export interface Sample {
  file: string
  html: string
}

// The code that the page of a language shows, by name: the page of the guide it comes from, and its place on that page.
// The guide stays the only place where the code is written.
const sources = {
  routes: ['routes', 0],
  action: ['actions', 0],
  refusal: ['write-a-rule', 0],
  tests: ['write-a-rule', 1],
  answer: ['write-a-rule', 2],
  listeners: ['events', 0],
  schedules: ['events', 1],
  start: ['command-line', 0],
  project: ['structure', 0],
} satisfies Record<string, [page: string, place: number]>

// The one that the page of a language shows alone, because it exists only there.
const own: Record<GuideLanguage, [page: string, place: number]> = {
  php: ['routes', 1],
  go: ['structure', 1],
  rust: ['actions', 1],
  node: ['routes', 1],
  kotlin: ['routes', 1],
}

// The name above a sample that is not a file.
const titles: Record<string, string> = { json: 'What the caller receives', bash: 'Terminal', text: 'shop' }

export type SampleName = keyof typeof sources | 'own'
type Samples = Record<GuideLanguage, Record<SampleName, Sample>>

declare const data: Samples
export { data }

export default {
  watch: ['../../*/*/*.md'],
  async load(): Promise<Samples> {
    const { srcDir, markdown, site } = (globalThis as unknown as { VITEPRESS_CONFIG: SiteConfig }).VITEPRESS_CONFIG
    const renderer = await createMarkdownRenderer(srcDir, markdown, site.base)

    const sample = (language: GuideLanguage, [page, place]: [string, number]): Sample => {
      const path = join(srcDir, language, latest(language), `${page}.md`)
      const block = [...readFileSync(path, 'utf8').matchAll(/^```(\w+)\n([\s\S]*?)^```$/gm)][place]

      if (!block) throw new Error(`${path} has no block of code number ${place + 1}.`)

      const [, syntax, code] = block
      const file = code.match(/^\/\/ (\S+?),?(?: .*)?\n/)
      const html = renderer.render(`\`\`\`${syntax}\n${file ? code.slice(file[0].length) : code}\`\`\``)

      return { file: file?.[1] ?? titles[syntax], html: html.match(/<pre[\s\S]*<\/pre>/)![0] }
    }

    return Object.fromEntries(
      (Object.keys(guides) as GuideLanguage[]).map((language) => [
        language,
        Object.fromEntries(Object.entries({ ...sources, own: own[language] }).map(([name, source]) => [name, sample(language, source as [string, number])])),
      ]),
    ) as Samples
  },
}
