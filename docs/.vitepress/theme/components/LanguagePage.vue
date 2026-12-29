<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import type { GuideLanguage } from '../guides'
import { languagePages } from '../languages'
import { data as samples, type SampleName } from '../samples.data'
import CodePart from './CodePart.vue'
import CodeSample from './CodeSample.vue'
import FactGrid from './FactGrid.vue'
import MoreLink from './MoreLink.vue'
import NextStep from './NextStep.vue'
import QuestionItems from './QuestionItems.vue'
import SiteHero from './SiteHero.vue'

// The page of Orbel in one language, in the order of a developer who discovers it: start a project, see what is there
// already, see what only this language has, then a refusal, a mistake, and the place of each thing. The code comes from the
// guide, and each part leads to its page there.
type Part = { name: string; text: string; code: SampleName; page: string; action: string }

const props = defineProps<{ language: GuideLanguage }>()
const page = computed(() => languagePages.find(({ slug }) => slug === props.language)!)
const code = computed(() => samples[props.language])
const others = computed(() => languagePages.filter(({ slug }) => slug !== props.language))

const start = computed<Part[]>(() => [
  { name: 'Create the project', text: 'The database, the API and the background work start together, on your machine.', code: 'start', page: 'command-line', action: 'See the commands' },
  { name: 'Open an address', text: 'The verb, the address, what to run. The caller must be signed in, unless you open the route.', code: 'routes', page: 'routes', action: 'Declare a route' },
  { name: 'Do the work', text: page.value.action, code: 'action', page: 'actions', action: 'Write an action' },
])

const refusal: Part[] = [
  { name: 'In the code', text: 'One condition, in the file of the order. Everyone who tries gets the same answer.', code: 'refusal', page: 'write-a-rule', action: 'Write the check' },
  { name: 'In two tests', text: 'One accepts, one refuses. Both carry the same name.', code: 'tests', page: 'write-a-rule#prove-it-with-two-tests', action: 'Write the test' },
]

const included = [
  { name: 'Requests', points: ['Each field checked before your code runs', 'Filters, order and pages', 'The same request sent twice, handled once', 'A limit on calls'] },
  { name: 'People', points: ['Passwords and sessions', 'One-time codes and passkeys', 'Google and Apple', 'Roles'] },
  { name: 'Work', points: ['Emails, SMS and notifications', 'Files', 'Work after the answer, tried again if it fails', 'Work at a fixed hour'] },
  { name: 'Production', points: ['Documentation in the OpenAPI format', 'Logs in JSON, metrics for Prometheus', 'SQLite, MySQL or PostgreSQL', 'Docker files'] },
]

const changes = [
  { change: 'A shipped order can be cancelled again.', result: 'The test of the order fails.' },
  { change: 'A new condition has no test.', result: 'The check of the project stops.' },
  { change: 'A file leaves its place.', result: 'The check of the project stops.' },
  { change: 'A new address does not say who may call it.', result: 'It asks for sign-in.' },
]

const life = [
  { name: 'Sorted by business', text: 'Orders with orders, products with products. The web and the database stay at the edge.' },
  { name: 'Ordinary files', text: 'Your editor, your packages and your habits stay. Orbel adds one command.' },
  { name: 'With an AI agent', text: 'Each project carries what an agent needs to know to write code in the right place.' },
]

const questions = computed(() => [
  { ask: 'Can I use it today?', answer: 'Not yet. The first official version is not out. The guide shows how you will work with it, and the status page says what is open.' },
  ...page.value.questions,
  { ask: 'Does Orbel make web pages?', answer: 'No. It answers in JSON. Your website and your apps call it, and you build them with the tools you like.' },
  { ask: 'Can our teams use different languages?', answer: 'Yes. Each API is its own project, with the same commands and the same form of answers.' },
])
</script>

<template>
  <div>
    <SiteHero :shape="page.shape" :title="page.title" :lead="page.lead">
      <a class="o-btn" :href="withBase(page.firstPage)">Read the guide</a>
      <a class="o-btn line" :href="page.repository">GitHub</a>
    </SiteHero>
    <section id="start" class="o-page o-chapter">
      <div class="o-title">
        <h2 class="o-say">From an empty folder to a first order.</h2>
        <p class="o-text">Three pieces of an example shop, in {{ page.name }}.</p>
      </div>
      <CodePart v-for="part in start" :key="part.name" :part="part" :guide="page.guide" :sample="code[part.code]" />
    </section>
    <section id="included" class="o-page o-chapter">
      <h2 class="o-say">What you will not have to write.</h2>
      <div class="included">
        <div v-for="group in included" :key="group.name">
          <h3>{{ group.name }}</h3>
          <ul>
            <li v-for="point in group.points" :key="point">{{ point }}</li>
          </ul>
        </div>
      </div>
    </section>
    <section id="own" class="o-page o-chapter">
      <div class="o-beside">
        <div>
          <h2 class="o-say">{{ page.own.title }}</h2>
          <p class="o-text why">{{ page.own.text }}</p>
          <MoreLink :link="page.guide + page.own.page" :name="page.own.action" />
        </div>
        <CodeSample :sample="code.own" />
      </div>
      <FactGrid :facts="page.facts" wide />
    </section>
    <section id="refusal" class="o-page o-chapter">
      <div class="o-title">
        <h2 class="o-say">A shipped order can no longer be cancelled.</h2>
        <p class="o-text">The order itself says no, and two tests prove it.</p>
      </div>
      <CodePart v-for="part in refusal" :key="part.name" :part="part" :guide="page.guide" :sample="code[part.code]" />
    </section>
    <section id="changes" class="o-page o-chapter">
      <h2 class="o-say">Someone changes the code in a hurry.</h2>
      <table>
        <thead>
          <tr><th scope="col">A colleague or an AI agent makes a mistake</th><th scope="col">What happens</th></tr>
        </thead>
        <tbody>
          <tr v-for="line in changes" :key="line.change"><td>{{ line.change }}</td><td>{{ line.result }}</td></tr>
        </tbody>
      </table>
      <p class="o-text limit">A mistake that no test covers still needs someone to read the change.</p>
    </section>
    <section id="project" class="o-page o-chapter">
      <div class="o-title">
        <h2 class="o-say">Open a project you did not write, and find your way.</h2>
        <div>
          <p class="o-text">Every Orbel project is sorted the same way, so a new developer knows where to look.</p>
          <MoreLink :link="page.guide + 'structure'" name="Read a project" />
        </div>
      </div>
      <FactGrid :facts="life" />
    </section>
    <section id="questions" class="o-page o-chapter o-beside">
      <h2 class="o-say">Questions about Orbel for {{ page.name }}.</h2>
      <QuestionItems :questions="questions" />
    </section>
    <NextStep :title="`Write your first route in ${page.name}.`" text="The guide goes with you, from the first command to the first test." action="Read the guide" :link="page.firstPage">
      <p class="o-text others">Or see Orbel in <template v-for="(other, index) in others" :key="other.slug"><a :href="withBase(other.link)">{{ other.name }}</a>{{ [', ', ', ', ' or ', '.'][index] }}</template></p>
    </NextStep>
  </div>
</template>

<style scoped>
.included {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 40px var(--o-gutter);
  margin-top: 40px;
}

h3 {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

ul {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

li {
  padding: 12px 0;
  border-top: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

.why {
  margin-top: 16px;
}

table {
  display: table;
  width: 100%;
  margin: 28px 0 0;
  table-layout: fixed;
}

tr {
  border: 0;
  background: none;
}

:is(th, td) {
  padding: 18px var(--o-gutter) 18px 0;
  border: 0;
  border-bottom: 1px solid var(--vp-c-divider);
  background: none;
  font-size: var(--t-3);
  font-weight: 400;
  letter-spacing: -0.012em;
  line-height: 1.4;
  text-align: left;
}

th:first-child {
  width: calc(50% + var(--o-gutter) / 2);
}

th {
  padding-block: 12px;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

td + td {
  font-weight: 500;
}

.limit {
  margin-top: 20px;
}

.others {
  margin-top: 24px;
}

@media (max-width: 960px) {
  .included {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .included {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 28px;
  }

  :is(th, td) {
    padding-right: 16px;
    font-size: var(--t-2);
    letter-spacing: 0;
    line-height: 1.5;
  }
}
</style>
