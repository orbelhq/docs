<script setup lang="ts">
import { withBase } from 'vitepress'
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
import QuestionList from './QuestionList.vue'
import SiteHero from './SiteHero.vue'

// What Cloud will do for a project, in the order a team meets it.
const chapters = [
  { name: 'Send your project, it will be online', text: 'At your own address, with a secure connection.', view: 'address' },
  { name: 'Try a change before your customers do', text: 'Each change will have an address of its own. Your team will use it there, then decide.', view: 'versions' },
  { name: 'See how the week is going', text: 'You will see which day is busy, what is slow and what went wrong.', view: 'days' },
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
  { name: 'A demonstration to share', text: 'You will send a link, and a client or a colleague will try your API.' },
  { name: 'Open to the people you invite', text: 'An API will be able to stay private, for one customer or one partner.' },
  { name: 'Asleep when nobody uses it', text: 'A small project will rest at night and wake up with the first visitor.' },
  { name: 'The sign-in of your company', text: 'Your employees will use the account they already have at work.' },
  { name: 'AI agents too', text: 'You will be able to open your API to the assistants your customers use, with the same rules.' },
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
  { ask: 'When does it open?', answer: 'After Orbel 4.0. No date is set yet.' },
  { ask: 'What will it cost?', answer: 'The prices will be announced at the opening.' },
  { ask: 'Do we have to use it?', answer: 'No. An Orbel project runs on the server you choose. Nothing in the framework is kept for Cloud customers.' },
  { ask: 'Which languages will it host?', answer: 'The five languages of Orbel: PHP, Go, Rust, Node.js and Kotlin.' },
]
</script>

<!-- Cloud is not open: only what is decided, in the future tense, with no date and no price. -->
<template>
  <div>
    <SiteHero shape="horizon" :title="['Orbel', 'Cloud']" lead="Hosting made for the APIs you build with Orbel. Coming next.">
      <a class="o-btn" :href="withBase('/framework')">Start with the framework</a>
    </SiteHero>
    <section class="o-page o-chapter care">
      <h2>You will not have to look after servers.</h2>
      <p class="o-text">With Orbel Cloud, we will do it for you, and your team will keep its time for your product.</p>
    </section>
    <section v-for="chapter in chapters" :key="chapter.name" class="o-page o-chapter chapter">
      <div>
        <h2>{{ chapter.name }}</h2>
        <p class="o-text">{{ chapter.text }}</p>
      </div>
      <div class="o-panel" aria-hidden="true">
        <p v-if="chapter.view === 'address'" class="address">api.your-shop.com</p>
        <div v-else-if="chapter.view === 'versions'" class="versions">
          <p>Online<strong>Free cancellation until 6 pm</strong></p>
          <p>To try first<strong>Free cancellation until 8 pm</strong></p>
        </div>
        <div v-else class="days">
          <p v-for="(day, index) in days" :key="index"><span :style="{ height: day.height + '%' }" />{{ day.name }}</p>
        </div>
      </div>
    </section>
    <section class="o-page o-chapter">
      <h2>And as your project grows</h2>
      <FactGrid :facts="more" />
    </section>
    <section class="o-page o-chapter">
      <h2>Who will look after what</h2>
      <table>
        <thead>
          <tr><td /><th scope="col">Your own server</th><th scope="col">Orbel Cloud</th></tr>
        </thead>
        <tbody>
          <tr v-for="row in care" :key="row.what">
            <th scope="row">{{ row.what }}</th>
            <td>{{ row.own }}</td>
            <td :class="{ us: row.cloud === 'Orbel' }">{{ row.cloud }}</td>
          </tr>
        </tbody>
      </table>
    </section>
    <section class="o-page o-chapter free">
      <h2 class="o-say">You will be free to move your project.</h2>
      <div class="o-text">
        <p>The same project is meant to run on Orbel Cloud and on your own server. If you leave, you take it with you.</p>
        <p>If your company needs servers kept for it alone, <a :href="withBase('/companies')">tell us about your project</a>.</p>
      </div>
    </section>
    <QuestionList title="Before you choose Cloud" :questions="questions" />
    <NextStep title="Be one of the first teams on Orbel Cloud." action="Tell us about your project" link="/companies" />
  </div>
</template>

<style scoped>
.care h2 {
  max-width: 13ch;
  font-size: clamp(46px, 9.4vw, 132px);
  letter-spacing: -0.06em;
  line-height: 0.96;
}

.care p {
  max-width: 40ch;
  margin: clamp(32px, 4vw, 56px) 0 0 auto;
}

.chapter {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 32px var(--o-gutter);
}

.chapter + .chapter {
  margin-top: calc(var(--o-gutter) - var(--o-space));
}

.chapter .o-text {
  max-width: 34ch;
  margin-top: 16px;
}

.o-panel {
  display: grid;
  align-items: center;
  min-height: clamp(240px, 27vw, 380px);
}

.address {
  font-size: clamp(26px, 4vw, 54px);
  font-weight: 500;
  letter-spacing: -0.05em;
  text-align: center;
}

.versions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.versions p {
  padding: 20px;
  border-radius: var(--o-radius-small);
  font-size: 16px;
}

.versions p:first-child {
  background: #0c0c0d;
  color: #fff;
}

.versions p:last-child {
  background: #fff;
}

.versions strong {
  display: block;
  margin-top: clamp(40px, 6vw, 88px);
  font-size: clamp(19px, 1.9vw, 25px);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.days {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: clamp(6px, 1vw, 14px);
  height: 100%;
  font-size: 16px;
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
  background: #0c0c0d;
}

table {
  width: 100%;
  margin-top: 40px;
  border-collapse: collapse;
  text-align: left;
}

th,
td {
  width: 25%;
  padding: 18px 16px 18px 0;
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: clamp(17px, 1.7vw, 22px);
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.3;
}

tr > :first-child {
  width: 50%;
}

thead th,
tbody td {
  color: var(--vp-c-text-2);
}

thead th {
  font-size: 16px;
  letter-spacing: 0;
}

tbody .us {
  color: var(--vp-c-text-1);
  font-weight: 500;
}

.free {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 32px var(--o-gutter);
  align-items: end;
}

.free p + p {
  margin-top: 1em;
}

@media (max-width: 760px) {
  .chapter,
  .free {
    grid-template-columns: minmax(0, 1fr);
  }

  .chapter + .chapter {
    margin-top: 0;
  }
}
</style>
