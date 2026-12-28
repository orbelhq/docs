// What Orbel is in each language. The page of a language, the menu, the home page and the documentation read it. The
// guide of the language explains everything that is said here.
import { firstPage, guides, latest, type GuideLanguage } from './guides'

type Text = { name: string; text: string }
type Language = {
  line: string
  title: [string, string]
  lead: string
  shape: 'quarter' | 'horizon' | 'turned' | 'steps' | 'dome'
  facts: Text[]
  own: { title: string; text: string; page: string; action: string }
  action: string
  questions: { ask: string; answer: string }[]
}

const languages: Record<GuideLanguage, Language> = {
  php: {
    line: 'One class per file. Orbel finds it and connects it.',
    title: ['The PHP you know.', 'Nothing to connect.'],
    lead: 'The open source PHP framework for JSON APIs.',
    shape: 'dome',
    facts: [
      { name: 'One class, one file', text: 'The name of the class is the name of the file. Your editor opens it in one step.' },
      { name: 'The standards you follow', text: 'PER Coding Style and PSR-4, as in the rest of the PHP world.' },
    ],
    own: { title: 'Name what you need. Orbel finds the class.', text: 'The route names an interface, and you write the class that reads the database. Orbel puts them together when it starts. There is no list to keep, and no class to register.', page: 'routes#read-without-an-action', action: 'Read a list' },
    action: 'A readonly class with one method. Its constructor says what it needs, and Orbel provides it.',
    questions: [
      { ask: 'Do I need to know PHP well?', answer: 'You need modern PHP: classes, types and enums. The guide shows each file you write, from the route to the test.' },
      { ask: 'Can I use other PHP packages?', answer: 'Yes. A project has an ordinary composer.json, so you add a package as you do today.' },
    ],
  },
  go: {
    line: 'Plain structs, and errors returned as values.',
    title: ['Simple like Go.', 'Nothing is hidden.'],
    lead: 'The open source Go framework for JSON APIs.',
    shape: 'horizon',
    facts: [
      { name: 'Errors stay values', text: 'A refusal of your business is an error you return, as everywhere else in Go.' },
      { name: 'The style you know', text: 'Short packages and small interfaces, as the Go team recommends.' },
    ],
    own: { title: 'Open main.go and read how it all fits.', text: 'One function gives each domain what it needs. You follow it with your editor, from the first line to the last. Nothing is found behind your back.', page: 'structure#connect-the-domains', action: 'Connect the domains' },
    action: 'A struct with one method. What it needs is in its fields, where you can see it.',
    questions: [
      { ask: 'Do I need to know Go well?', answer: 'You need the basics: structs, interfaces and errors. The guide shows each file you write, from the route to the test.' },
      { ask: 'Can I use other Go modules?', answer: 'Yes. A project has an ordinary go.mod, so you add a module as you do today.' },
    ],
  },
  rust: {
    line: 'Inputs read at compile time, and refusals returned as Result.',
    title: ['Rust checks your code.', 'Mistakes show early.'],
    lead: 'The open source Rust framework for JSON APIs.',
    shape: 'quarter',
    facts: [
      { name: 'A new status', text: 'Use match on a status, and the compiler shows each place where a new one has no answer.' },
      { name: 'Rust as you write it', text: 'Newtypes, enums and Result, with the names of the Rust API Guidelines.' },
    ],
    own: { title: 'Add a field. The compiler asks where it comes from.', text: 'What leaves your API is a struct, filled in one place. Add a field to it, and the project does not compile until you give it a value. A field that is not in the struct is never shown.', page: 'actions#what-it-shows', action: 'Shape an answer' },
    action: 'A struct with one async method. Errors travel with the question mark.',
    questions: [
      { ask: 'Do I need to know Rust well?', answer: 'You need structs, enums, traits and Result. The guide shows each file you write, from the route to the test.' },
      { ask: 'Can I use other crates?', answer: 'Yes. A project has an ordinary Cargo.toml, so you add a crate as you do today.' },
    ],
  },
  node: {
    line: 'Describe a request once, and get its type and its checks.',
    title: ['Your API in TypeScript.', 'Described only once.'],
    lead: 'The open source Node.js framework for JSON APIs.',
    shape: 'turned',
    facts: [
      { name: 'Strict from the first file', text: 'TypeScript in its strict mode, and Biome to check the code. Your team has no setting to debate.' },
      { name: 'Modern Node.js', text: 'ES modules everywhere, as in the projects you start today.' },
    ],
    own: { title: 'Types vanish when the program runs. The checks stay.', text: 'TypeScript cannot check what a stranger sends you: its types are gone by then. So you describe a request as a value. Orbel checks it while the program runs, and TypeScript draws the type from it.', page: 'routes#read-without-an-action', action: 'Describe a request' },
    action: 'A class with one async method. Its input is described just above it.',
    questions: [
      { ask: 'Do I need to know TypeScript?', answer: 'Yes, the basics: classes and types. The guide shows each file you write, from the route to the test.' },
      { ask: 'Can I use other npm packages?', answer: 'Yes. A project has an ordinary package.json, so you add a package as you do today.' },
    ],
  },
  kotlin: {
    line: 'Small classes, and routes the compiler can follow.',
    title: ['Concise Kotlin.', 'Less to assemble.'],
    lead: 'The open source Kotlin framework for JSON APIs.',
    shape: 'steps',
    facts: [
      { name: 'The compiler asks', text: 'Sealed interfaces list what can happen, and the compiler asks for an answer to each one.' },
      { name: 'Less to assemble', text: 'You write the action. Orbel builds it with what it needs.' },
    ],
    own: { title: 'One question mark makes a filter optional.', text: 'A list of orders can be filtered by status, or not: the type says so, and the compiler makes you handle both. Orbel reads the same class to check the request.', page: 'routes#read-without-an-action', action: 'Read a list' },
    action: 'A class with one method. Its constructor says what it needs, and Orbel provides it.',
    questions: [
      { ask: 'Do I need to know Kotlin well?', answer: 'You need classes, null safety and lambdas. The guide shows each file you write, from the route to the test.' },
      { ask: 'Can I use Java and Kotlin libraries?', answer: 'Yes. A project has an ordinary Gradle file, so you add a library as you do today.' },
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
