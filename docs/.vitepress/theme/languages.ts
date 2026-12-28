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
  start: Text
  action: string
  rule: string
  tests: string
  questions: { ask: string; answer: string }[]
}

const languages: Record<GuideLanguage, Language> = {
  php: {
    line: 'One class per file. Orbel finds it and connects it.',
    title: ['The PHP you know.', 'The rules you decide.'],
    lead: 'The open source PHP framework for JSON APIs.',
    shape: 'dome',
    facts: [
      { name: 'Nothing to connect', text: 'Add a file in the right place, and Orbel finds it. There is no list to keep up to date.' },
      { name: 'One class, one file', text: 'You open a project written by someone else and you know where to look.' },
      { name: 'The standards you follow', text: 'PER Coding Style and PSR-4, as in the rest of the PHP world.' },
    ],
    start: { name: 'Familiar from the first file', text: 'Routes read like a list, actions are small classes, and Orbel builds them for you. If you write modern PHP, you already know your way around.' },
    action: 'A readonly class with one method, run. It finds, it acts, it saves. Orbel gives it what its constructor asks for.',
    rule: 'The order refuses by itself. Every action that cancels an order calls this method, and gets the same refusal.',
    tests: 'One test shows that the rule accepts, the other that it refuses. Both run with PHPUnit.',
    questions: [
      { ask: 'Do I need to know PHP well?', answer: 'You need modern PHP: classes, types and enums. The guide shows each file you write, from the route to the test.' },
      { ask: 'Can I use other PHP packages?', answer: 'Yes. A project has an ordinary composer.json, so you add a package as you do today.' },
    ],
  },
  go: {
    line: 'Plain structs, and errors returned as values.',
    title: ['Simple like Go.', 'Strict on your rules.'],
    lead: 'The open source Go framework for JSON APIs.',
    shape: 'horizon',
    facts: [
      { name: 'Nothing is hidden', text: 'Each function receives what it needs. One file shows how the project is connected.' },
      { name: 'Errors stay values', text: 'A refusal of your business is an error you return, as everywhere else in Go.' },
      { name: 'The style you know', text: 'Short packages and small interfaces, as the Go team recommends.' },
    ],
    start: { name: 'Familiar from the first file', text: 'Routes are a list of calls, actions are plain structs, and errors come back as values. If you read Go, you can read an Orbel project.' },
    action: 'A struct with one method, Run. It finds, it acts, it saves. What it needs is in its fields, where you can see it.',
    rule: 'The order refuses by itself, with an ordinary error. Every action that cancels an order calls this method, and gets the same refusal.',
    tests: 'One test shows that the rule accepts, the other that it refuses. Both run with go test.',
    questions: [
      { ask: 'Do I need to know Go well?', answer: 'You need the basics: structs, interfaces and errors. The guide shows each file you write, from the route to the test.' },
      { ask: 'Can I use other Go modules?', answer: 'Yes. A project has an ordinary go.mod, so you add a module as you do today.' },
    ],
  },
  rust: {
    line: 'Inputs read at compile time, and refusals returned as Result.',
    title: ['Rust checks your code.', 'Orbel checks your rules.'],
    lead: 'The open source Rust framework for JSON APIs.',
    shape: 'quarter',
    facts: [
      { name: 'Mistakes show early', text: 'Orbel reads your fields when the program is compiled. A wrong one stops there, before anyone calls your API.' },
      { name: 'The compiler asks', text: 'Use match on a status, and the compiler shows each place where a new one has no answer.' },
      { name: 'Rust as you write it', text: 'Newtypes, enums and Result, with the names of the Rust API Guidelines.' },
    ],
    start: { name: 'Familiar from the first file', text: 'Routes lead to async actions, inputs are plain structs, and errors travel with the question mark. If you write Rust, nothing here is a new language.' },
    action: 'A struct with one async method, run. It finds, it acts, it saves. The derive on the input reads the fields while the program compiles.',
    rule: 'The order refuses by itself, with an ordinary Result. Every action that cancels an order calls this method, and gets the same refusal.',
    tests: 'One test shows that the rule accepts, the other that it refuses. Both run with the usual test attribute.',
    questions: [
      { ask: 'Do I need to know Rust well?', answer: 'You need structs, enums, traits and Result. The guide shows each file you write, from the route to the test.' },
      { ask: 'Can I use other crates?', answer: 'Yes. A project has an ordinary Cargo.toml, so you add a crate as you do today.' },
    ],
  },
  node: {
    line: 'Describe a request once, and get its type and its checks.',
    title: ['Your API in TypeScript.', 'Your rules in one place.'],
    lead: 'The open source Node.js framework for JSON APIs.',
    shape: 'turned',
    facts: [
      { name: 'Described once', text: 'You describe what a request holds. Its type and its checks both come from that description.' },
      { name: 'Strict from the first file', text: 'TypeScript in its strict mode, and Biome to check the code. Your team has no setting to debate.' },
      { name: 'Modern Node.js', text: 'ES modules everywhere, as in the projects you start today.' },
    ],
    start: { name: 'Familiar from the first file', text: 'Routes are a list of calls, actions are small classes, and types come from what you describe. The people who write your screens can read the server too.' },
    action: 'A class with one async method, run. It finds, it acts, it saves. The input is described once, and TypeScript draws its type from it.',
    rule: 'The order refuses by itself, and its status is private. Every action that cancels an order calls this method, and gets the same refusal.',
    tests: 'One test shows that the rule accepts, the other that it refuses. Both are short enough to read aloud.',
    questions: [
      { ask: 'Do I need to know TypeScript?', answer: 'Yes, the basics: classes and types. The guide shows each file you write, from the route to the test.' },
      { ask: 'Can I use other npm packages?', answer: 'Yes. A project has an ordinary package.json, so you add a package as you do today.' },
    ],
  },
  kotlin: {
    line: 'Small classes, and routes the compiler can follow.',
    title: ['Concise Kotlin.', 'Rules that stay.'],
    lead: 'The open source Kotlin framework for JSON APIs.',
    shape: 'steps',
    facts: [
      { name: 'A missing value is seen', text: 'What can be empty says so in its type, and the compiler asks you to deal with it.' },
      { name: 'The compiler asks', text: 'Sealed interfaces list what can happen, and the compiler asks for an answer to each one.' },
      { name: 'Less to assemble', text: 'You write the action. Orbel builds it with what it needs.' },
    ],
    start: { name: 'Familiar from the first file', text: 'Routes are one short function, actions are small classes, and the compiler links one to the other. If you write Kotlin, you already know your way around.' },
    action: 'A class with one method, run. It finds, it acts, it saves. Orbel gives it what its constructor asks for.',
    rule: 'The order refuses by itself, in one line. Every action that cancels an order calls this method, and gets the same refusal.',
    tests: 'One test shows that the rule accepts, the other that it refuses. Both carry a name you can read.',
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
