<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import { languagePages } from '../languages'
import NextStep from './NextStep.vue'
import OpenQuestions from './OpenQuestions.vue'
import SiteHero from './SiteHero.vue'
import SitePart from './SitePart.vue'

// An offer, written as it will be read. It leaves this page when the first real one arrives.
const offer = [
  { name: 'The company', text: 'We make software for dental clinics.' },
  { name: 'The first months', text: 'You will build its new API, with one other developer.' },
  { name: 'The language', text: 'Kotlin.' },
  { name: 'The place', text: 'From home, or at our office.' },
  { name: 'The pay', text: 'A monthly range, written here in figures.' },
  { name: 'The next step', text: 'The technical lead will answer you.' },
]

const stops = [
  { name: 'Sent', text: 'You give us the text.' },
  { name: 'Read', text: 'We ask for what is missing.' },
  { name: 'Online', text: 'Candidates write to you directly.' },
  { name: 'Filled', text: 'You tell us, and we take it down.' },
]

const words = [
  { vague: 'Attractive pay', clear: 'An amount, or a range' },
  { vague: 'Exciting projects', clear: 'The first thing to build' },
  { vague: 'Flexible place', clear: 'The city, or from home' },
]

const questions = [
  { ask: 'Must the company already use Orbel?', answer: 'No. It can also be about to start. The offer will say which.' },
  { ask: 'Is it only for developers?', answer: 'No. A product owner or a technical lead can be wanted too.' },
  { ask: 'Will Orbel choose the candidates?', answer: 'No. They will write to the company, and the company will choose.' },
  { ask: 'Can an agency publish for its client?', answer: 'Yes, if the offer names the company where the person will work.' },
]
</script>

<!-- No offer yet. When one arrives, the list of offers comes first on this page. -->
<template>
  <div>
    <SiteHero shape="quarter" :title="['Work with Orbel.', 'Offers will be here.']" lead="Jobs at the companies that build with Orbel, not at Orbel. Yours can be the first offer.">
      <a class="o-btn" href="#write">Publish an offer</a>
      <a class="o-btn line" href="#candidates">Look for a job</a>
    </SiteHero>

    <SitePart name="The offer" title="Say it all in one short text." text="Before writing to you, a good candidate wants to know the work, the team, the place and the pay.">
      <a class="o-btn" href="#write">Publish an offer</a>
      <template #object>
        <div>
          <p class="o-example">Example of an offer</p>
          <dl class="letter">
            <div v-for="line in offer" :key="line.name"><dt>{{ line.name }}</dt><dd>{{ line.text }}</dd></div>
          </dl>
        </div>
      </template>
    </SitePart>

    <SitePart name="Publishing" title="From your message to a published offer." text="Publishing will be free. We will tell you when your offer is online.">
      <template #object>
        <ol class="stops">
          <li v-for="stop in stops" :key="stop.name"><strong>{{ stop.name }}</strong><p class="o-text">{{ stop.text }}</p></li>
        </ol>
      </template>
    </SitePart>

    <SitePart night name="Our reading" title="We will ask for plain words." text="We will read each offer before it goes online. When a sentence says too little, we will ask you for a better one.">
      <template #object>
        <ul class="words">
          <li v-for="word in words" :key="word.vague"><del>{{ word.vague }}</del><strong>{{ word.clear }}</strong></li>
        </ul>
      </template>
    </SitePart>

    <SitePart id="candidates" name="Candidates" title="Be ready for the first offer." text="There is no offer to read today. Until then, choose a language you know, build something small, and keep it to show to companies.">
      <a class="o-btn" :href="withBase('/docs')">Read the documentation</a>
      <template #object>
        <ul class="languages">
          <li v-for="{ name, link } in languagePages" :key="name"><a :href="withBase(link)">{{ name }}<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5" /></svg></a></li>
        </ul>
      </template>
    </SitePart>

    <OpenQuestions title="Before you publish, or apply." :questions="questions" />
    <NextStep id="write" title="Who are you looking for?" text="The position, the language and the place are enough to begin." action="Publish an offer" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
/* A letter, with the name of each thing in its margin. */
.letter div {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 5fr);
  align-items: baseline;
  gap: 4px 24px;
  margin-top: 24px;
}

.letter div:first-child {
  margin-top: 16px;
}

dt {
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

.letter dd {
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

/* The four moments of an offer, on one line. */
.stops li {
  position: relative;
  padding: 0 0 36px 40px;
}

.stops li:last-child {
  padding-bottom: 0;
}

.stops li::before {
  position: absolute;
  top: 9px;
  left: 0;
  width: 15px;
  height: 15px;
  border: 2px solid var(--vp-c-text-1);
  border-radius: 50%;
  background: var(--vp-c-bg);
  content: '';
}

.stops li:not(:last-child)::after {
  position: absolute;
  top: 28px;
  bottom: -6px;
  left: 7px;
  border-left: 1px solid var(--vp-c-text-1);
  content: '';
}

.stops li:nth-child(3)::before {
  border-color: var(--o-leaf);
  background: var(--o-leaf);
}

.stops li:nth-child(3) strong {
  color: var(--o-leaf);
}

.stops strong {
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.words li {
  display: grid;
  gap: 4px;
  padding: 24px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.words li:first-child {
  padding-top: 0;
  border: 0;
}

.words li:last-child {
  padding-bottom: 0;
}

.words del {
  color: var(--vp-c-text-2);
  font-size: var(--t-4);
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.words strong {
  font-size: clamp(1.75rem, 3.4vw, 3rem);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1.15;
}

.languages a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-top: 1px solid var(--vp-c-divider);
  font-size: var(--t-6);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.languages li:first-child a {
  padding-top: 0;
  border: 0;
}

.languages svg {
  color: var(--vp-c-text-2);
  transition: transform 0.16s ease-out;
}

.languages a:hover {
  color: var(--o-earth);
}

.languages a:hover svg {
  transform: translateX(4px);
}

@media (max-width: 600px) {
  .letter div {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
