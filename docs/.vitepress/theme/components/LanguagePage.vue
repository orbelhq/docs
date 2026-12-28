<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import type { GuideLanguage } from '../guides'
import { languagePages } from '../languages'
import { data as samples, type SampleName } from '../samples.data'
import ExchangeFrame from './ExchangeFrame.vue'
import CodeSample from './CodeSample.vue'
import FactGrid from './FactGrid.vue'
import QuestionItems from './QuestionItems.vue'
import RowList from './RowList.vue'
import SiteHero from './SiteHero.vue'

// The page of Orbel in one language: one rule and what protects it, then the rest of an API, with its code. The code
// comes from the guide, and each part leads to its page there.
type Part = { name: string; wide?: boolean; text: string; code: SampleName; page: string; action: string }
type Chapter = { id: string; menu: string; title: string; text: string; parts: Part[] }

const props = defineProps<{ language: GuideLanguage }>()
const page = computed(() => languagePages.find(({ slug }) => slug === props.language)!)
const code = computed(() => samples[props.language])
const others = computed(() => languagePages.filter(({ slug }) => slug !== props.language).map(({ name, line, link }) => ({ name, text: line, link })))

const included = computed(() => [
  {
    name: 'Requests',
    items: [
      { name: 'Routes', text: 'One line opens an address.', page: 'routes' },
      { name: 'Checked requests', text: 'A missing or unknown field is refused, and the answer names it.', page: 'actions#what-it-receives' },
      { name: 'Lists', text: 'Name the filters and the order you allow. Orbel checks them before your query runs.', page: 'routes#read-without-an-action' },
      { name: 'Documentation', text: 'Written from your routes, so it says what your API really does.', page: 'routes' },
    ],
  },
  {
    name: 'Business',
    items: [
      { name: 'Rules', text: 'Written once, in the code of your business.', page: 'write-a-rule' },
      { name: 'Tests', text: 'Two for each refusal: one that accepts, one that rejects.', page: 'write-a-rule#prove-it-with-two-tests' },
      { name: 'Actions', text: 'What a person can do. It succeeds as a whole, or nothing changes.', page: 'actions' },
      { name: 'Refusals', text: 'Each one has a code that your website and your app can rely on.', page: 'write-a-rule#what-the-caller-receives' },
    ],
  },
  {
    name: 'People',
    items: [
      { name: 'Access', text: 'A caller must be signed in, unless you open the route. A role is one word more.', page: 'routes#who-may-call-it' },
      { name: 'Limits', text: 'Someone who tries a thousand passwords is stopped.', page: 'routes#who-may-call-it' },
      { name: 'Sign-in', text: 'A password, a one-time code, a passkey, Google or Apple.' },
      { name: 'Messages', text: 'By email, by SMS or as a notification on the phone.' },
    ],
  },
  {
    name: 'Background',
    items: [
      { name: 'Events', text: 'An order is placed, and its receipt follows.', page: 'events#after-an-event' },
      { name: 'Schedules', text: 'Work that runs every night, at the hour you choose.', page: 'events#at-a-fixed-time' },
      { name: 'Retries', text: 'What fails is tried again, for about a day and a half.', page: 'events#when-it-fails' },
      { name: 'Data', text: 'SQLite to start. PostgreSQL or MySQL with one line.', page: 'command-line#start-a-project' },
    ],
  },
].map(({ name, items }) => ({ name, items: items.map(({ page: target, ...item }) => ({ ...item, link: target && page.value.guide + target })) })))

const chapters = computed<Chapter[]>(() => [
  {
    id: 'rules',
    menu: 'Your rules',
    title: 'Write the rule once. A change that breaks it is stopped.',
    text: `A shop decides that a shipped order can no longer be cancelled. Here is that rule in ${page.value.name}, its two tests, and the answer that its website receives.`,
    parts: [
      { name: 'The order refuses', text: page.value.rule, code: 'rule', page: 'write-a-rule', action: 'Write a rule' },
      { name: 'Two tests prove it', text: page.value.tests, code: 'tests', page: 'write-a-rule#prove-it-with-two-tests', action: 'Test a rule' },
      { name: 'The website knows why', text: 'It receives a code that does not change, and a sentence it can show.', code: 'answer', page: 'write-a-rule#what-the-caller-receives', action: 'Read an answer' },
    ],
  },
  {
    id: 'start',
    menu: 'First files',
    title: page.value.start.name,
    text: page.value.start.text,
    parts: [
      { name: 'Every address in one list', wide: true, text: 'The verb, the address, then what to run. The last line is for the team only: a role is one word at the end.', code: 'routes', page: 'routes', action: 'Declare a route' },
      { name: 'An action reads like a script', wide: true, text: page.value.action, code: 'action', page: 'actions', action: 'Write an action' },
    ],
  },
  {
    id: 'background',
    menu: 'After the answer',
    title: 'The customer has the answer. The receipt follows.',
    text: 'The receipt, the message and the clean-up of the night come after, without keeping anyone waiting.',
    parts: [
      { name: 'One thing leads to another', wide: true, text: 'The event is saved with the order. If the order is not saved, no receipt is written.', code: 'listeners', page: 'events', action: 'Follow an event' },
      { name: 'Every night at three', wide: true, text: 'Give the hour, the action and the list to go through. There is no other tool to install.', code: 'schedules', page: 'events#at-a-fixed-time', action: 'Plan a task' },
    ],
  },
  {
    id: 'project',
    menu: 'Your project',
    title: 'Looking for the orders? Open the orders folder.',
    text: 'Each file has one place and one name. A new colleague finds the orders in the orders, and so does an agent.',
    parts: [
      { name: 'Sorted by business', text: 'The first level shows what your company does. The database and the web stay at the edge.', code: 'project', page: 'structure', action: 'Read a project' },
      { name: 'The same few words every day', text: 'Two commands start the project. Then orbel test runs the tests, and orbel check looks at everything before you publish.', code: 'start', page: 'command-line', action: 'See the commands' },
    ],
  },
])

// A change asked to an AI agent, and what Orbel does with it.
const exchange = [
  { who: 'You', words: 'Let customers cancel from the orders page.' },
  { who: 'AI agent', words: 'Done. Every order can be cancelled.' },
  { who: 'Orbel', words: 'Stopped. A shipped order can no longer be cancelled.', strong: true, sign: 'no' },
  { who: 'AI agent', words: 'Corrected. A shipped order is refused again.' },
  { who: 'Orbel', words: 'Accepted.', strong: true, sign: 'yes' },
]

const questions = computed(() => [
  ...page.value.questions,
  { ask: 'Does Orbel make web pages?', answer: 'No. Orbel answers in JSON. Your website and your apps call it, and you build them with the tools you like.' },
  { ask: 'What if someone changes the test too?', answer: 'Then the change shows it. The rule and its two tests are in the code, so the person who reviews it sees that the rule itself has changed, and decides.' },
  { ask: 'What does Orbel not catch?', answer: 'A rule that nobody has written. Orbel checks the rules of your project, not the ones you have in mind. Your team still reads what matters before it goes online.' },
  { ask: 'Can our teams use different languages?', answer: 'Yes. Each API is its own project. The five languages share the same commands, and their APIs answer in the same form.' },
  { ask: 'Where can I run it?', answer: 'On the server you choose. Orbel Cloud will be another choice when it opens.' },
  { ask: 'Is it free?', answer: 'Yes. Orbel is open source, under the MIT licence, and what you build with it belongs to you.' },
])

const menu = computed(() => {
  const [rules, start, ...rest] = chapters.value.map(({ id, menu: name }) => ({ id, name }))

  return [rules, { id: 'agents', name: 'AI agents' }, start, { id: 'included', name: 'What comes with it' }, ...rest, { id: 'questions', name: 'Questions' }]
})

// The menu beside the page follows the reader.
const here = ref('rules')
let observer: IntersectionObserver | undefined

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => entries.forEach(({ isIntersecting, target }) => isIntersecting && (here.value = target.id)),
    { rootMargin: '-20% 0px -75%' },
  )
  menu.value.forEach(({ id }) => observer!.observe(document.getElementById(id)!))
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div>
    <SiteHero :shape="page.shape" :title="page.title" :lead="`${page.lead} A change that breaks a rule you wrote is stopped.`">
      <a class="o-btn" :href="withBase(page.firstPage)">Get started</a>
      <a class="o-btn line" :href="page.repository">GitHub</a>
    </SiteHero>
    <div class="o-page layout">
      <nav class="beside" aria-label="On this page">
        <a v-for="{ id, name } in menu" :key="id" :href="`#${id}`" :aria-current="here === id ? 'true' : undefined">{{ name }}</a>
      </nav>
      <div class="content">
        <template v-for="chapter in chapters" :key="chapter.id">
          <section :id="chapter.id">
            <h2 class="o-say">{{ chapter.title }}</h2>
            <p class="o-text intro">{{ chapter.text }}</p>
            <div v-for="part in chapter.parts" :key="part.name" class="part" :class="{ wide: part.wide }">
              <div>
                <h3>{{ part.name }}</h3>
                <p class="o-text">{{ part.text }}</p>
                <a class="more" :href="withBase(page.guide + part.page)">
                  {{ part.action }}
                  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.75" /></svg>
                </a>
              </div>
              <CodeSample :sample="code[part.code]" />
            </div>
          </section>
          <template v-if="chapter.id === 'rules'">
            <section id="agents">
              <ExchangeFrame
                stacked
                title="Now an agent changes the code."
                text="It writes fast, and it does not know what nobody told it. The tests of the rule are there to tell it."
                name="A change, by an AI agent"
                :lines="exchange"
                note="Orbel protects the rules you have written. It cannot guess the others."
              />
            </section>
          </template>
          <template v-if="chapter.id === 'start'">
            <section id="included">
              <h2 class="o-say">Sign-in, lists and night work are already there. <span>Your days go to the rules of your business, in the {{ page.name }} you write today.</span></h2>
              <FactGrid class="facts" :facts="page.facts" />
              <div v-for="group in included" :key="group.name" class="group">
                <h3>{{ group.name }}</h3>
                <FactGrid :facts="group.items" wide />
              </div>
            </section>
          </template>
        </template>
        <section id="questions">
          <h2>Questions about Orbel for {{ page.name }}</h2>
          <QuestionItems class="answers" :questions="questions" />
        </section>
        <section>
          <h2 class="o-say">Write your first rule in {{ page.name }}.</h2>
          <a class="o-btn last" :href="withBase(`${page.guide}write-a-rule`)">Get started</a>
          <h2 class="other">Your team writes something else?</h2>
          <RowList :rows="others" />
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: clamp(40px, 5vw, 72px);
  padding-block: var(--o-space);
}

.beside {
  position: sticky;
  top: 40px;
  align-self: start;
}

.beside a {
  display: flex;
  align-items: center;
  min-height: 36px;
  padding-left: 16px;
  border-left: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

.beside a:is(:hover, [aria-current]) {
  color: var(--vp-c-text-1);
}

.beside a[aria-current] {
  border-color: var(--vp-c-text-1);
  font-weight: 500;
}

section {
  scroll-margin-top: 40px;
}

section + section {
  margin-top: calc(var(--o-space) * 1.25);
}

.o-say {
  max-width: 30ch;
}

.o-say span {
  color: var(--vp-c-text-2);
}

.intro {
  max-width: 62ch;
  margin-top: 12px;
}

.facts {
  margin-bottom: clamp(40px, 5vw, 64px);
}

.group {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 4fr);
  gap: 20px var(--o-gutter);
  padding: 36px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.group:last-child {
  padding-bottom: 0;
}

.group h3 {
  color: var(--vp-c-text-2);
  font-size: var(--t-3);
  font-weight: 400;
  letter-spacing: 0;
  line-height: 1.4;
}

.group .facts {
  margin: 0;
}

.part {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: 20px var(--o-gutter);
  margin-top: 48px;
}

/* Long lines of code take the whole width, under their text. */
.part.wide {
  grid-template-columns: minmax(0, 1fr);
}

.part.wide > div {
  max-width: 62ch;
}

.part h3 {
  margin-bottom: 8px;
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.more {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 44px;
  font-size: var(--t-1);
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.5;
}

.more svg {
  color: var(--vp-c-text-2);
  transition: transform 0.16s ease-out;
}

.more:hover {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 5px;
}

.more:hover svg {
  transform: translateX(3px);
}

.answers {
  margin-top: 28px;
}

.last {
  margin-top: 24px;
}

.other {
  margin: var(--o-space) 0 12px;
}

@media (max-width: 1100px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .beside {
    display: none;
  }
}

@media (max-width: 760px) {
  .group,
  .part {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
