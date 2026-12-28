// What makes Orbel feel at home in each language. The page of a language, the framework page, the menu and the
// documentation read it. Each line says something that the guide of the language explains.
import { firstPage, guides, latest, type GuideLanguage } from './guides'

type Fact = { name: string; text: string }
type Language = { line: string; lead: string; say: [strong: string, soft: string]; shape: 'quarter' | 'horizon' | 'turned' | 'steps' | 'whole'; facts: Fact[] }

const languages: Record<GuideLanguage, Language> = {
  php: {
    line: 'One class per file, and nothing to connect.',
    lead: 'Build JSON APIs for production in modern PHP.',
    shape: 'whole',
    say: ['Your team already knows PHP.', 'It can spend its time on your business, and leave the wiring to Orbel.'],
    facts: [
      { name: 'Nothing to connect', text: 'Add a file in the right place, and Orbel finds it. There is no list to keep up to date.' },
      { name: 'One class, one file', text: 'You open a project written by someone else and you know where to look.' },
      { name: 'The standards you follow', text: 'PER Coding Style and PSR-4, as in the rest of the PHP world.' },
    ],
  },
  go: {
    line: 'Short packages, and errors returned as values.',
    lead: 'Build JSON APIs for production in plain, readable Go.',
    shape: 'horizon',
    say: ['Go says things simply.', 'Your business can be written the same way: short files, plain words, and no magic to guess.'],
    facts: [
      { name: 'Nothing is hidden', text: 'Each function receives what it needs. One file shows how the project is connected.' },
      { name: 'Errors stay values', text: 'A refusal of your business is an error you return, as everywhere else in Go.' },
      { name: 'The style you know', text: 'Short packages and small interfaces, as the Go team recommends.' },
    ],
  },
  rust: {
    line: 'Your fields are read at compile time.',
    lead: 'Build JSON APIs for production, with the compiler on your side.',
    shape: 'quarter',
    say: ['Rust catches the mistakes of the code.', 'Orbel catches the change that breaks a rule your team has written.'],
    facts: [
      { name: 'Mistakes show early', text: 'Orbel reads your fields when the program is compiled. A wrong one stops there, before anyone calls your API.' },
      { name: 'No case is forgotten', text: 'Add a status to an order, and the compiler shows each place that must answer for it.' },
      { name: 'Rust as you write it', text: 'Newtypes, enums and Result, with the names of the Rust API Guidelines.' },
    ],
  },
  node: {
    line: 'Strict TypeScript, with ES modules.',
    lead: 'Build JSON APIs for production in strict TypeScript.',
    shape: 'turned',
    say: ['One language for your website and your API.', 'The people who write your screens can read the rules behind them.'],
    facts: [
      { name: 'Described once', text: 'You describe what a request holds. Its type and its checks both come from that description.' },
      { name: 'Strict from the first file', text: 'TypeScript in its strict mode, and Biome to check the code. Your team has no setting to debate.' },
      { name: 'Modern Node.js', text: 'ES modules everywhere, as in the projects you start today.' },
    ],
  },
  kotlin: {
    line: 'Data classes, and a typed list of routes.',
    lead: 'Build JSON APIs for production in concise, safe Kotlin.',
    shape: 'steps',
    say: ['Kotlin keeps code short and safe.', 'Orbel does the same for a whole project, from the first route to the work done at night.'],
    facts: [
      { name: 'A missing value is seen', text: 'What can be empty says so in its type, and the compiler asks you to deal with it.' },
      { name: 'No case is forgotten', text: 'Sealed interfaces list what can happen, so nothing is left without an answer.' },
      { name: 'Less to assemble', text: 'You write the action. Orbel builds it with what it needs.' },
    ],
  },
}

// The languages in the order of the guides, with the address of their page and of their guide.
export const languagePages = (Object.keys(guides) as GuideLanguage[]).map((slug) => ({
  slug,
  name: guides[slug].name,
  link: `/${slug}/`,
  guide: `/${slug}/${latest(slug)}/`,
  firstPage: `/${slug}/${latest(slug)}/${firstPage}`,
  repository: `https://github.com/orbelhq/${slug}-framework`,
  ...languages[slug],
}))
