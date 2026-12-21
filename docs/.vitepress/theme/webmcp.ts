// The tools the site gives to an AI agent that runs in the browser, through WebMCP:
// https://webmachinelearning.github.io/webmcp/. Both only read the Markdown files written by ../agents.ts.

type Tool = {
  name: string
  description: string
  inputSchema: object
  annotations: { readOnlyHint: boolean }
  execute: (input: Record<string, string>) => Promise<{ content: { type: 'text'; text: string }[] }>
}
type ModelContext = { registerTool: (tool: Tool) => unknown }

const tools: Tool[] = [
  {
    name: 'search_orbel_docs',
    description: 'Find the pages of the Orbel documentation and blog about a subject. Returns their titles, URLs and summaries.',
    inputSchema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'Words to look for, for example "rate limiting".' } },
      required: ['query'],
    },
    annotations: { readOnlyHint: true },
    execute: async ({ query }) => {
      const words = query.toLowerCase().split(/\s+/).filter(Boolean)
      const pages = (await read('/llms.txt')).split('\n').filter((line) => line.startsWith('- ['))
      const matches = pages.filter((page) => words.every((word) => page.toLowerCase().includes(word)))

      return text(matches.join('\n') || 'No page matches. Read /llms.txt for the list of every page.')
    },
  },
  {
    name: 'read_orbel_page',
    description: 'Read a page of the Orbel site as Markdown.',
    inputSchema: {
      type: 'object',
      properties: { path: { type: 'string', description: 'The path of the page, for example "/php/2.x/routing".' } },
      required: ['path'],
    },
    annotations: { readOnlyHint: true },
    execute: async ({ path }) => {
      const page = new URL(path, location.origin).pathname.replace(/\/$/, '/index').replace(/(\.md|\.html)?$/, '.md')

      return text(await read(page))
    },
  },
]

// Registers the tools when the browser supports WebMCP. Older versions of the API hang from `navigator`.
export function registerTools(): void {
  const { modelContext } = document as { modelContext?: ModelContext }
  const context = modelContext ?? (navigator as { modelContext?: ModelContext }).modelContext

  tools.forEach((tool) => context?.registerTool(tool))
}

async function read(path: string): Promise<string> {
  const response = await fetch(path)

  if (!response.ok) throw new Error(`${path} answered ${response.status}.`)

  return response.text()
}

function text(content: string) {
  return { content: [{ type: 'text' as const, text: content }] }
}
