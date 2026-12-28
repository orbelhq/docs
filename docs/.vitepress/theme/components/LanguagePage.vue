<script setup lang="ts">
import { withBase } from 'vitepress'
import type { GuideLanguage } from '../guides'
import { languagePages } from '../languages'
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
import QuestionList from './QuestionList.vue'
import RowList from './RowList.vue'
import SiteHero from './SiteHero.vue'

// The page of Orbel in one language: what the language brings, then what Orbel gives, each thing with its page in the guide.
const props = defineProps<{ language: GuideLanguage }>()
const page = languagePages.find(({ slug }) => slug === props.language)!
const others = languagePages.filter(({ slug }) => slug !== props.language).map(({ name, line, link }) => ({ name, text: line, link }))

const groups = [
  {
    name: 'Your business',
    items: [
      { name: 'Rules', text: 'A rule is written once, with the tests that protect it.', page: 'write-a-rule' },
      { name: 'Actions', text: 'What a person can do. It succeeds as a whole, or nothing changes.', page: 'actions' },
    ],
  },
  {
    name: 'Your API',
    items: [
      { name: 'Routes', text: 'One line opens an address.', page: 'routes' },
      { name: 'Access', text: 'Closed until you open it, to everyone or to one role.', page: 'routes#who-may-call-it' },
      { name: 'Checked requests', text: 'A missing or unknown field is refused, and the answer names it.', page: 'actions#what-it-receives' },
      { name: 'Lists', text: 'Long lists come page by page.', page: 'routes#read-without-an-action' },
    ],
  },
  {
    name: 'What happens next',
    items: [
      { name: 'Events', text: 'An order is placed, and its receipt follows.', page: 'events#after-an-event' },
      { name: 'Schedules', text: 'Work that runs every night, at the hour you choose.', page: 'events#at-a-fixed-time' },
    ],
  },
  {
    name: 'Every day',
    items: [
      { name: 'One command', text: 'Start, test and check a project with the same few words.', page: 'command-line' },
      { name: 'A project you can read', text: 'Each file has one place, for your team and for an AI agent.', page: 'structure' },
    ],
  },
].map(({ name, items }) => ({ name, items: items.map(({ page: target, ...item }) => ({ ...item, link: page.guide + target })) }))

const questions = [
  { ask: 'Does Orbel make web pages?', answer: 'No. Orbel answers in JSON. Your website and your apps call it, and you build them with the tools you like.' },
  { ask: 'Can our teams use different languages?', answer: 'Yes. Each API is its own project. The five languages share the same commands, and their APIs answer in the same form.' },
  { ask: 'Is it free?', answer: 'Yes. Orbel is open source, under the MIT licence, and what you build with it belongs to you.' },
]
</script>

<template>
  <div>
    <SiteHero :shape="page.shape" :title="['Orbel', `for ${page.name}`]" :lead="page.lead">
      <a class="o-btn" :href="withBase(page.firstPage)">Read the {{ page.name }} guide</a>
      <a class="o-btn line" :href="page.repository">GitHub</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <h2 class="o-say">{{ page.say[0] }} <span>{{ page.say[1] }}</span></h2>
    </section>
    <section class="o-page o-chapter">
      <h2>It stays {{ page.name }}</h2>
      <FactGrid :facts="page.facts" />
    </section>
    <section class="o-page o-chapter">
      <h2>What comes with Orbel</h2>
      <div class="map">
        <div v-for="group in groups" :key="group.name" class="group">
          <h3>{{ group.name }}</h3>
          <FactGrid :facts="group.items" wide />
        </div>
      </div>
    </section>
    <section class="o-page o-chapter">
      <h2>The same Orbel in four other languages</h2>
      <RowList class="others" :rows="others" />
    </section>
    <QuestionList title="Before you start" :questions="questions" />
    <NextStep :title="`Follow one rule, from a sentence to ${page.name}.`" action="Write a rule" :link="`${page.guide}write-a-rule`" />
  </div>
</template>

<style scoped>
.o-say span {
  color: var(--vp-c-text-2);
}

.map {
  margin-top: clamp(28px, 3vw, 40px);
}

.group {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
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

.others {
  margin-top: 16px;
}

@media (max-width: 760px) {
  .group {
    grid-template-columns: minmax(0, 1fr);
    padding: 28px 0;
  }
}
</style>
