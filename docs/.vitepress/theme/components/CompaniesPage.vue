<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import MoreLink from './MoreLink.vue'
import NextStep from './NextStep.vue'
import OpenQuestions from './OpenQuestions.vue'
import SiteHero from './SiteHero.vue'
import SitePart from './SitePart.vue'

// The software of a company, seen from above, with the one part that changes.
const rooms = ['Customers', 'Orders', 'Stock', 'Website']

const signs = ['It costs you time every week.', 'Someone can explain how it works.', 'It can change alone.']

const proposal = [
  { name: 'What we build', text: 'The part, described in your words' },
  { name: 'What stays', text: 'Everything we will not touch' },
  { name: 'What we need', text: 'The people, and the access' },
  { name: 'When it is done', text: 'What you will be able to do with it' },
  { name: 'The price', text: 'Known before we begin' },
  { name: 'After', text: 'Stop here, or choose the next part' },
]

const work = [
  { you: 'Explain how the work is done today', we: 'Turn it into a clear list' },
  { you: 'Name one person who decides', we: 'Show this person what works, as we go' },
  { you: 'Try it with real cases', we: 'Correct what is wrong' },
  { you: 'Say when it goes online', we: 'Put it online with your team' },
]

const kept = ['The code.', 'The data.', 'The server you chose.', 'The documentation.']

const questions = [
  { ask: 'We have no developer. Can we begin?', answer: 'Yes. But someone must look after the software once it is online. We agree on who before we begin.' },
  { ask: 'We are starting from nothing. Is it for us?', answer: 'Yes. We begin with one part that is useful by itself, and the next ones join it.' },
  { ask: 'Do you also make the website or the app?', answer: 'Orbel builds what is behind them: the data, the accounts, the work done in the background. Your team or your agency keeps the screens.' },
  { ask: 'How long does a first part take?', answer: 'It depends on the part. We tell you before you agree.' },
  { ask: 'Where will our data be?', answer: 'On the server you choose, in the country you choose.' },
  { ask: 'What if Orbel stops one day?', answer: 'Your software runs on your server, without us. The license lets any developer keep Orbel, and change it.' },
]
</script>

<template>
  <div>
    <SiteHero shape="turned" :title="['Keep what works.', 'Rebuild one part.']" lead="We build it with your team, beside the software you have. Open to a few companies.">
      <a class="o-btn" href="#write">Start a project</a>
    </SiteHero>

    <SitePart name="One part" title="Your software stays. One part changes." text="The new part takes its place beside what you already have. Your customers and your team keep the rest as it is.">
      <template #object>
        <div>
          <p class="o-example">Example of a company</p>
          <ul class="plan">
            <li v-for="room in rooms" :key="room">{{ room }}</li>
            <li class="new"><strong>Invoices</strong>The part we rebuild</li>
          </ul>
        </div>
      </template>
    </SitePart>

    <SitePart name="Where to begin" title="Start where it already costs you time." text="A good first part is useful by itself. We choose it with you, and we tell you if Orbel is the wrong tool for it.">
      <template #object>
        <div class="signs">
          <ul>
            <li v-for="sign in signs" :key="sign">{{ sign }}</li>
          </ul>
          <p class="o-text">Leave for later what works well, what nobody can explain, and what would change everything else.</p>
        </div>
      </template>
    </SitePart>

    <SitePart name="The proposal" title="Read everything before you say yes." text="You receive a short document, in plain words. The work begins once you agree with it.">
      <a class="o-btn" href="#write">Start a project</a>
      <template #object>
        <div class="sheet">
          <p class="o-line">Your first part</p>
          <dl>
            <div v-for="line in proposal" :key="line.name"><dt>{{ line.name }}</dt><dd>{{ line.text }}</dd></div>
          </dl>
        </div>
      </template>
    </SitePart>

    <SitePart name="The team" title="You work with the people who make Orbel." text="Nascent Tech makes Orbel, and builds its own products with it. The same people will build your part, with your developers or your agency.">
      <MoreLink link="/partners" name="You are an agency?" />
      <template #object>
        <table class="work">
          <thead>
            <tr><th scope="col">You</th><th scope="col">We</th></tr>
          </thead>
          <tbody>
            <tr v-for="step in work" :key="step.you"><td>{{ step.you }}</td><td>{{ step.we }}</td></tr>
          </tbody>
        </table>
      </template>
    </SitePart>

    <SitePart night name="What you keep" title="When we leave, everything stays." text="You need no subscription to keep your software running. Your team, or another one, can go on with it.">
      <template #object>
        <ul class="kept">
          <li v-for="thing in kept" :key="thing">{{ thing }}</li>
        </ul>
      </template>
    </SitePart>

    <OpenQuestions title="Before you write to us." :questions="questions" />
    <NextStep id="write" title="Tell us about your software." text="Two sentences are enough: what your company does, and what goes wrong today." action="Start a project" :link="contact" :note="contactNote">
      <a class="o-btn line" :href="withBase('/status')">See what is ready</a>
    </NextStep>
  </div>
</template>

<style scoped>
/* A house of five rooms. Four stay as they are. */
.plan {
  display: grid;
  grid-template: minmax(104px, auto) minmax(132px, auto) minmax(104px, auto) / minmax(0, 5fr) minmax(0, 7fr);
  margin-top: 16px;
  border: 1px solid var(--vp-c-text-1);
  border-radius: var(--o-radius);
  overflow: hidden;
}

.plan li {
  padding: 20px 24px;
  font-size: var(--t-3);
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.plan li:nth-child(1) {
  border-right: 1px solid var(--vp-c-text-1);
}

.plan li:nth-child(3) {
  grid-area: 2 / 1;
  border-top: 1px solid var(--vp-c-text-1);
}

.plan li:nth-child(4) {
  grid-area: 3 / 1;
  border-top: 1px solid var(--vp-c-text-1);
}

.plan .new {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  grid-area: 2 / 2 / 4 / 3;
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
  font-size: var(--t-2);
  letter-spacing: 0;
}

.plan strong {
  font-size: clamp(min(2rem, 10vw), 4vw, 3.5rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1.1;
}

table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
}

th {
  width: 50%;
  padding: 0 24px 16px 0;
  text-align: left;
}

td {
  padding: 20px 24px 20px 0;
  border-top: 1px solid var(--vp-c-divider);
  vertical-align: top;
}

th:last-child,
td:last-child {
  padding-right: 0;
}

tr:last-child td {
  padding-bottom: 0;
}

.signs li {
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.signs li + li {
  margin-top: 16px;
}

.signs .o-text {
  max-width: 46ch;
  margin-top: 32px;
}

.sheet {
  padding: 32px;
  border: 1px solid var(--vp-c-text-1);
  border-radius: 0 var(--o-radius) var(--o-radius) var(--o-radius);
}

.sheet dl {
  margin-top: 20px;
}

.sheet dl div {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  gap: 4px 24px;
  padding: 14px 0;
  border-top: 1px solid var(--vp-c-divider);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

.sheet dl div:last-child {
  padding-bottom: 0;
}

.sheet dt {
  color: var(--vp-c-text-2);
}

.sheet dl div:nth-child(5) dd {
  color: var(--o-earth);
  font-weight: 500;
}

.work th {
  font-size: clamp(3rem, 6vw, 5rem);
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 1;
}

.work td {
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

.kept li {
  font-size: clamp(2rem, 4.2vw, 3.75rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1.25;
}

@media (max-width: 860px) {
  .sheet {
    padding: 24px;
  }

  .plan li {
    padding: 16px;
  }
}
</style>
