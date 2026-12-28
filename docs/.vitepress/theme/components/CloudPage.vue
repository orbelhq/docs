<script setup lang="ts">
import { withBase } from 'vitepress'
import ExchangeFrame from './ExchangeFrame.vue'
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
import QuestionList from './QuestionList.vue'
import SiteHero from './SiteHero.vue'

// What Cloud will do for a project, in the order a team meets it.
const versions = [
  { who: 'Your customers', words: 'Free cancellation until 6 pm.' },
  { who: 'Your team', words: 'Free cancellation until 8 pm.', strong: true },
]

const online = [
  { who: 'Address', words: 'api.your-shop.com' },
  { who: 'Connection', words: 'Secure' },
  { who: 'State', words: 'Online', strong: true, sign: 'yes' },
]

const days = [
  { name: 'M', height: 26 },
  { name: 'T', height: 30 },
  { name: 'W', height: 38 },
  { name: 'T', height: 34 },
  { name: 'F', height: 62 },
  { name: 'S', height: 100 },
  { name: 'S', height: 84 },
]

const more = [
  { name: 'Your whole team', text: 'Everyone will work in the same place, with the rights you give them.' },
  { name: 'Open to the people you invite', text: 'An API will be able to stay private, for one customer or one partner.' },
  { name: 'The sign-in of your company', text: 'Your employees will use the account they already have at work.' },
]

// Who looks after what, with and without Cloud.
const care = [
  { what: 'The rules of your business', own: 'You', cloud: 'You' },
  { what: 'Your project', own: 'You', cloud: 'You' },
  { what: 'Putting a version online', own: 'You', cloud: 'Orbel' },
  { what: 'The servers and their updates', own: 'You', cloud: 'Orbel' },
  { what: 'The database', own: 'You', cloud: 'Orbel' },
  { what: 'The secure connection', own: 'You', cloud: 'Orbel' },
]

const questions = [
  { ask: 'When does it open?', answer: 'After the framework. No date is set yet.' },
  { ask: 'What will it cost?', answer: 'The prices will be announced at the opening.' },
  { ask: 'Do we have to use it?', answer: 'No. An Orbel project runs on the server you choose. Nothing in the framework is kept for Cloud customers.' },
]
</script>

<!-- Cloud is not open: only what is decided, in the future tense, with no date and no price. -->
<template>
  <div>
    <SiteHero shape="horizon" :title="['You build the API.', 'We will run it.']" lead="Orbel Cloud will host the APIs you build with Orbel. The projects you start today are meant to run there too.">
      <a class="o-btn" :href="withBase('/#languages')">Choose your language</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <ExchangeFrame
        title="The shop wants 8 pm. Try it first."
        text="Each change will have an address of its own. Your team will use it there while customers keep 6 pm, until you say yes."
        name="One API, two versions"
        :lines="versions"
      />
    </section>
    <section class="o-page o-chapter">
      <ExchangeFrame title="Send your project. It will be online." text="At your own address, with a secure connection." name="Your project" :lines="online" />
    </section>
    <section class="o-page o-chapter chapter">
      <div>
        <h2 class="o-say">See how the week is going.</h2>
        <p class="o-text">You will see that Saturday is busy, which answer is slow and what went wrong.</p>
      </div>
      <div class="o-frame" aria-hidden="true">
        <p class="o-frame-name">Requests this week</p>
        <div class="days">
          <p v-for="(day, index) in days" :key="index" :class="{ busy: day.height === 100 }"><span :style="{ height: day.height + '%' }" />{{ day.name }}</p>
        </div>
      </div>
    </section>
    <section class="o-page o-chapter chapter">
      <div>
        <h2 class="o-say">Your rules stay with you. The servers come to us.</h2>
        <p class="o-text">On your own server, your team looks after everything. On Orbel Cloud, it will keep what makes your business different.</p>
      </div>
      <div class="o-frame">
        <table>
          <thead>
            <tr><th scope="col">Who will look after what</th><th scope="col">Your own server</th><th scope="col">Orbel Cloud</th></tr>
          </thead>
          <tbody>
            <tr v-for="row in care" :key="row.what">
              <th scope="row">{{ row.what }}</th>
              <td>{{ row.own }}</td>
              <td :class="{ us: row.cloud === 'Orbel' }">{{ row.cloud }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <section class="o-page o-chapter">
      <h2>Decide who gets in</h2>
      <FactGrid :facts="more" />
    </section>
    <section class="o-page o-chapter free">
      <h2 class="o-say">You will be able to leave, with your project.</h2>
      <div class="o-text">
        <p>The same project is meant to run on Orbel Cloud and on your own server. If you leave, you take it with you.</p>
        <p>If your company needs servers kept for it alone, <a :href="withBase('/companies')">tell us about your project</a>.</p>
      </div>
    </section>
    <QuestionList title="Before you choose Cloud" :questions="questions" />
    <NextStep title="Start on your own server today." text="Build your first API now, and move it to Orbel Cloud when it opens, if you want to." action="Choose your language" link="/#languages" />
  </div>
</template>

<style scoped>
.chapter {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 40px clamp(40px, 6vw, 88px);
}

.chapter .o-text {
  max-width: 44ch;
  margin-top: 16px;
}

.days {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: clamp(6px, 1vw, 14px);
  height: 260px;
  padding: 24px;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
  text-align: center;
}

.days p {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  align-items: end;
  gap: 10px;
}

.days span {
  border-radius: 4px 4px 0 0;
  background: var(--vp-c-divider);
}

.days .busy {
  color: var(--vp-c-text-1);
  font-weight: 500;
}

.days .busy span {
  background: var(--vp-c-text-1);
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th,
td {
  width: 25%;
  padding: 14px 8px;
  overflow-wrap: anywhere;
  font-size: var(--t-2);
  font-weight: 400;
  letter-spacing: 0;
  line-height: 1.5;
}

tr > :first-child {
  width: 50%;
  padding-left: 24px;
}

tr > :last-child {
  padding-right: 24px;
}

tbody tr {
  border-top: 1px solid var(--vp-c-divider);
}

thead {
  background: var(--vp-c-bg-soft);
}

thead th,
tbody td {
  color: var(--vp-c-text-2);
}

thead th {
  padding-block: 12px;
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

tbody .us {
  color: var(--vp-c-text-1);
  font-weight: 500;
}

.free {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 32px var(--o-gutter);
  align-items: baseline;
}

.free p + p {
  margin-top: 1em;
}

@media (max-width: 860px) {
  .chapter,
  .free {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
