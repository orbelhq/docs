<script setup lang="ts">
import { contact } from '../contact'
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
import QuestionList from './QuestionList.vue'
import SiteHero from './SiteHero.vue'

// A first meeting with the example shop.
const meeting = [
  { who: 'Orbel', words: 'Until when can a customer cancel for free?' },
  { who: 'The shop', words: 'The day before.' },
  { who: 'Orbel', words: 'Even at midnight?' },
  { who: 'The shop', words: 'No. After 6 pm, we cannot rent the bike to someone else.' },
]

const moments = [
  { name: 'You are starting a new service', text: 'You know what it must do for your customers. You want a first part online, built so that the next ones are easy to add.' },
  { name: 'Nobody dares to touch the old software', text: 'Each change breaks something else. We take one part out of it, write its rules down, and rebuild it beside the old one.' },
  { name: 'Your teams now code with AI agents', text: 'They go faster than you can read. You want to know that what goes online is what was decided.' },
  { name: 'Each team works its own way', text: 'You want one way of building that a person can carry from one team to another.' },
]

// What stays in the company after the first project.
const results = [
  { name: 'A part of your API, online', text: 'Used by your customers or your teams, on your own server.' },
  { name: 'Your rules, written down', text: 'The ones everybody knew, and the ones that only one person had in mind.' },
  { name: 'A team that can go on', text: 'Your developers build it with us, so that they can do the next part themselves.' },
]

const questions = [
  { ask: 'Is Orbel ready for a real project?', answer: 'Not for everything yet. Version 4.0 is in preparation, and no company runs Orbel in production today. This is why we start with one small part, and the people who make Orbel work on it with you.' },
  { ask: 'Do we have to replace what we have?', answer: 'No. The new part works beside your current software, and you decide what comes next.' },
  { ask: 'An agency made our website. Can it take part?', answer: 'Yes. We build the first part with the people who look after your software, in your company or in your agency.' },
  { ask: 'We have no developer. Can we work together?', answer: 'Yes, but the project will need someone to keep it alive. We will talk about it first, because a project left alone helps nobody.' },
  { ask: 'What will it cost?', answer: 'It depends on the first part we choose. You will know the price before we begin.' },
]

// How the first project goes.
const steps = [
  'You write to us, and tell us what your company does.',
  'We choose the first part to build together: one that is useful by itself.',
  'We build it with your developers or your agency, on your own server.',
]

// What a company asks before it trusts a tool. Each answer is true of the framework itself.
const trust = [
  { name: 'Who can reach your data', text: 'You decide who can see what, and who can change it. Your security team can check these rules before anything goes online.' },
  { name: 'Where it lives', text: 'On the server you choose, in the country you choose.' },
  { name: 'What the software does', text: 'Orbel is open source. Your experts can read all of it, and so can the ones you hire.' },
  { name: 'If we part, or if Orbel stops', text: 'Your project stays on your server and keeps running. The licence lets any developer keep Orbel, change it and look after it.' },
]

// The services that open after the first projects.
const later = [
  { name: 'Before you build', text: 'A workshop with the people who know the business, to write down how it works. Or a trial on one real case, to decide with something in front of you.' },
  { name: 'While you build', text: 'Training for your team, on its own project. Then a review of the whole before it goes online, with what to correct first.' },
  { name: 'Once it is live', text: 'Priority support, with an answer from the people who make Orbel. And servers kept for your company alone, if you need them.' },
]
</script>

<template>
  <div>
    <SiteHero shape="turned" :title="['Orbel for', 'companies']" lead="Build your APIs with the people who make Orbel. We start with a few companies.">
      <a class="o-btn" :href="contact">Write to us</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <h2>We start with a conversation</h2>
      <p class="o-text">This is how one could go with a bike rental shop.</p>
      <dl class="meeting">
        <div v-for="line in meeting" :key="line.words" :class="{ shop: line.who !== 'Orbel' }">
          <dt>{{ line.who }}</dt>
          <dd>{{ line.words }}</dd>
        </div>
      </dl>
      <div class="found">
        <p>Nobody had ever written that hour down. Now it is a rule, and your API will keep it.</p>
      </div>
    </section>
    <section class="o-page o-chapter">
      <h2>When companies need us</h2>
      <FactGrid :facts="moments" wide />
    </section>
    <section class="o-page o-chapter first">
      <h2>Your first project</h2>
      <div>
        <ol class="o-steps">
          <li v-for="step in steps" :key="step">{{ step }}</li>
        </ol>
        <p class="o-text">We are opening this to a few companies now.</p>
        <a class="o-btn" :href="contact">Write to us</a>
      </div>
    </section>
    <section class="o-page o-chapter">
      <h2>What stays with you at the end</h2>
      <FactGrid :facts="results" />
    </section>
    <section class="o-page o-chapter">
      <div class="o-panel">
        <h2>What your security team will want to know</h2>
        <dl class="trust">
          <div v-for="answer in trust" :key="answer.name">
            <dt>{{ answer.name }}</dt>
            <dd>{{ answer.text }}</dd>
          </div>
        </dl>
      </div>
    </section>
    <section class="o-page o-chapter">
      <h2>What will come next</h2>
      <ol class="later">
        <li v-for="step in later" :key="step.name">
          <h3>{{ step.name }}</h3>
          <p class="o-text">{{ step.text }}</p>
        </li>
      </ol>
    </section>
    <QuestionList title="Before you write to us" :questions="questions" />
    <NextStep title="Which part of your software worries you most?" action="Write to us" :link="contact" />
  </div>
</template>

<style scoped>
h2 + .o-text {
  margin-top: 12px;
}

.meeting {
  margin-top: clamp(40px, 5vw, 72px);
}

.meeting div {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 10fr);
  align-items: baseline;
  padding: 14px 0;
  color: var(--vp-c-text-2);
}

.meeting .shop {
  margin-bottom: 28px;
  color: var(--vp-c-text-1);
}

.meeting dt {
  font-size: 16px;
}

.meeting dd {
  margin: 0;
  font-size: clamp(26px, 3.6vw, 48px);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1.12;
  text-wrap: balance;
}

.found {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 10fr);
}

.found p {
  grid-column: 2;
  max-width: 44ch;
  font-size: clamp(18px, 1.6vw, 21px);
  line-height: 1.55;
}

.first {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 32px var(--o-gutter);
}

.first .o-steps {
  margin-bottom: 32px;
}

.first .o-btn {
  margin-top: 24px;
}

.trust {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(32px, 4vw, 56px) var(--o-gutter);
  margin: clamp(40px, 5vw, 72px) 0 0;
}

.trust dt {
  font-size: clamp(22px, 2.1vw, 28px);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.trust dd {
  max-width: 34ch;
  margin: 8px 0 0;
  font-size: 18px;
  line-height: 1.5;
}

.later {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--o-gutter);
  margin-top: 48px;
  list-style: none;
}

/* Each moment starts lower than the one before. */
.later li:nth-child(2) {
  margin-top: clamp(40px, 6vw, 88px);
}

.later li:nth-child(3) {
  margin-top: clamp(80px, 12vw, 176px);
}

h3 {
  margin-bottom: 12px;
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-text-1);
  font-size: clamp(22px, 2.1vw, 28px);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

@media (max-width: 760px) {
  .meeting div,
  .found,
  .first,
  .trust,
  .later {
    grid-template-columns: minmax(0, 1fr);
  }

  .found p {
    grid-column: 1;
  }

  .later li:nth-child(n) {
    margin-top: 0;
  }
}
</style>
