<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import type { GuideLanguage } from '../guides'
import { languagePages } from '../languages'
import { data as samples, type SampleName } from '../samples.data'
import CodeSample from './CodeSample.vue'
import FactGrid from './FactGrid.vue'
import MoreLink from './MoreLink.vue'
import QuestionItems from './QuestionItems.vue'
import SiteHero from './SiteHero.vue'

// The page of Orbel in one language: first what exists only there, then the life of one request, with its code. The code
// comes from the guide, and each part leads to its page there.
type Part = { name: string; text: string; code?: SampleName; page: string; action: string; wide?: boolean }
type Chapter = { id: string; menu: string; title: string; text?: string; parts: Part[] }

const props = defineProps<{ language: GuideLanguage }>()
const page = computed(() => languagePages.find(({ slug }) => slug === props.language)!)
const code = computed(() => samples[props.language])
const others = computed(() => languagePages.filter(({ slug }) => slug !== props.language))

const chapters = computed<Chapter[]>(() => [
  {
    id: 'request',
    menu: 'One request',
    title: 'A customer places an order.',
    text: 'One line opens the address, and one short action does the work.',
    parts: [
      { name: 'The address', wide: true, text: 'The verb, the address, what to run. The caller must be signed in, unless you open the route. The last line is for the team only.', code: 'routes', page: 'routes', action: 'Declare a route' },
      { name: 'The action', wide: true, text: page.value.action, code: 'action', page: 'actions', action: 'Write an action' },
    ],
  },
  {
    id: 'refusal',
    menu: 'One refusal',
    title: 'A shipped order can no longer be cancelled.',
    text: 'The order itself says no, so everyone who tries gets the same answer.',
    parts: [
      { name: 'In the code', text: 'One condition, in the file of the order. It knows nothing of the web or the database.', code: 'refusal', page: 'write-a-rule', action: 'Write a refusal' },
      { name: 'In two tests', text: 'One accepts, one refuses. Both carry the name of the refusal.', code: 'tests', page: 'write-a-rule#prove-it-with-two-tests', action: 'Test a refusal' },
      { name: 'In the answer', text: 'Your website reads the code, which does not change, and can show the sentence.', code: 'answer', page: 'write-a-rule#what-the-caller-receives', action: 'Read an answer' },
    ],
  },
  {
    id: 'background',
    menu: 'After the answer',
    title: 'The customer has the answer. The receipt follows.',
    text: 'What can wait is done after, and tried again when it fails, for about a day and a half.',
    parts: [
      { name: 'After an order', wide: true, text: 'The event is saved with the order. If the order is not saved, no receipt is written.', code: 'listeners', page: 'events', action: 'Follow an event' },
      { name: 'Every night at three', wide: true, text: 'The hour, the action, and the list to go through.', code: 'schedules', page: 'events#at-a-fixed-time', action: 'Plan a task' },
    ],
  },
  {
    id: 'project',
    menu: 'Your project',
    title: 'Looking for the orders? Open the orders folder.',
    parts: [
      { name: 'Sorted by business', text: 'The first level shows what your company does. The database and the web stay at the edge.', code: 'project', page: 'structure', action: 'Read a project' },
      { name: 'On your machine', text: 'The database, the API and the background work start together.', code: 'start', page: 'command-line', action: 'See the commands' },
      { name: 'On your server', text: 'The program of your project updates the database, answers the requests and does the background work. Docker files are supplied.', page: 'command-line#on-a-server', action: 'Run it on a server' },
    ],
  },
])

// What stops a change, and the one thing that nothing stops: the last line makes the others believable.
const changes = [
  { change: 'A shipped order can be cancelled again.', result: 'The test of that refusal fails.', sign: 'yes' },
  { change: 'A new refusal has no test.', result: 'The check of the project stops.', sign: 'yes' },
  { change: 'A file leaves its place.', result: 'The check of the project stops.', sign: 'yes' },
  { change: 'A new address does not say who may call it.', result: 'It asks for sign-in.', sign: 'yes' },
  { change: 'A mistake that no test covers.', result: 'Nothing stops it. Someone has to read the change.', sign: 'no' },
]

// Only what the page has not shown yet.
const included = [
  { name: 'Checked requests', text: 'A missing or unknown field is refused before your action runs.' },
  { name: 'Lists', text: 'Filters, order and pages, limited to what you allow.' },
  { name: 'Sign-in', text: 'A password. An official package adds one-time codes, passkeys, Google and Apple.' },
  { name: 'Limits', text: 'Someone who tries a thousand passwords is stopped.' },
  { name: 'Double requests', text: 'The same request sent twice is handled once.' },
  { name: 'Files', text: 'Checked when they arrive, and given back only to those who may read them.' },
  { name: 'Messages', text: 'By email, by SMS or as a notification, with several providers.' },
  { name: 'Other services', text: 'Calls that expect the other side to be down sometimes.' },
  { name: 'Documentation', text: 'Written from your code, in the OpenAPI format.' },
  { name: 'Logs and metrics', text: 'In JSON, and in the format of Prometheus.' },
]

const questions = computed(() => [
  { ask: 'Can I use it today?', answer: 'Not yet. The first official version is not out. The guide shows how you will work with it, and the status page says what is open.' },
  ...page.value.questions,
  { ask: 'Does Orbel make web pages?', answer: 'No. It answers in JSON. Your website and your apps call it, and you build them with the tools you like.' },
  { ask: 'Which databases can I use?', answer: 'SQLite, MySQL or PostgreSQL, by one setting. Redis is possible, never required.' },
  { ask: 'Can our teams use different languages?', answer: 'Yes. Each API is its own project, with the same commands and the same form of answers.' },
])

const menu = computed(() => {
  const [request, refusal, ...rest] = chapters.value.map(({ id, menu: name }) => ({ id, name }))

  return [{ id: 'own', name: `Only in ${page.value.name}` }, request, refusal, { id: 'changes', name: 'A change' }, ...rest, { id: 'included', name: 'Also included' }, { id: 'questions', name: 'Questions' }]
})

// The menu beside the page follows the reader.
const here = ref('own')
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
    <SiteHero :shape="page.shape" :title="page.title" :lead="page.lead">
      <a class="o-btn" :href="withBase(page.firstPage)">Read the guide</a>
      <a class="o-btn line" :href="page.repository">GitHub</a>
    </SiteHero>
    <div class="o-page layout">
      <nav class="beside" aria-label="On this page">
        <a v-for="{ id, name } in menu" :key="id" :href="`#${id}`" :aria-current="here === id ? 'true' : undefined">{{ name }}</a>
      </nav>
      <div class="content">
        <section id="own">
          <h2 class="o-say">{{ page.own.title }}</h2>
          <p class="o-text intro">{{ page.own.text }}</p>
          <MoreLink class="after" :link="page.guide + page.own.page" :name="page.own.action" />
          <CodeSample :sample="code.own" />
          <FactGrid class="facts" :facts="page.facts" wide />
        </section>
        <template v-for="chapter in chapters" :key="chapter.id">
          <section :id="chapter.id">
            <h2 class="o-say">{{ chapter.title }}</h2>
            <p v-if="chapter.text" class="o-text intro">{{ chapter.text }}</p>
            <div v-for="part in chapter.parts" :key="part.name" class="part" :class="{ wide: part.wide }">
              <div>
                <h3>{{ part.name }}</h3>
                <p class="o-text">{{ part.text }}</p>
                <MoreLink :link="page.guide + part.page" :name="part.action" />
              </div>
              <CodeSample v-if="part.code" :sample="code[part.code]" />
            </div>
          </section>
          <section v-if="chapter.id === 'refusal'" id="changes">
            <h2 class="o-say">Someone changes the code in a hurry.</h2>
            <p class="o-text intro">A colleague or an AI agent, it makes no difference. Here is what stops a mistake, and what does not.</p>
            <dl class="changes">
              <div v-for="line in changes" :key="line.change">
                <dt>{{ line.change }}</dt>
                <dd><span class="o-sign" :class="line.sign">{{ line.result }}</span></dd>
              </div>
            </dl>
          </section>
        </template>
        <section id="included">
          <h2 class="o-say">What you will not have to write.</h2>
          <FactGrid :facts="included" wide />
        </section>
        <section id="questions">
          <h2>Questions about Orbel for {{ page.name }}</h2>
          <QuestionItems class="answers" :questions="questions" />
        </section>
        <section>
          <h2 class="o-say">Write your first route in {{ page.name }}.</h2>
          <a class="o-btn last" :href="withBase(page.firstPage)">Read the guide</a>
          <p class="o-text other">Or see Orbel in <template v-for="(other, index) in others" :key="other.slug"><a :href="withBase(other.link)">{{ other.name }}</a>{{ [', ', ', ', ' or ', '.'][index] }}</template></p>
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

.intro {
  max-width: 62ch;
  margin-top: 12px;
}

.after {
  margin-bottom: 16px;
}

.changes {
  margin: 28px 0 0;
}

.changes div {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px var(--o-gutter);
  padding: 16px 0;
  border-top: 1px solid var(--vp-c-divider);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

.changes div:first-child {
  border: 0;
}

.changes dt {
  color: var(--vp-c-text-2);
}

.changes dd {
  margin: 0;
}

.changes .o-sign {
  display: block;
  padding-left: 28px;
}

.changes .o-sign::before {
  margin-left: -28px;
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

.answers {
  margin-top: 28px;
}

.last {
  margin-top: 24px;
}

.other {
  margin-top: 28px;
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
  .changes div,
  .part {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
