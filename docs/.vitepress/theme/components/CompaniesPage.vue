<script setup lang="ts">
import { contact, contactNote } from '../contact'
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
  { name: '“Nobody dares to touch it.”', text: 'Each change breaks something else. We take one part out of it, write its rules down, and rebuild it beside the old one.' },
  { name: '“The AI writes faster than we can read.”', text: 'You want what goes online to be what you decided. A change that breaks a written rule is stopped.' },
  { name: '“Only one person knows how it works.”', text: 'The rule is in their head, or in a spreadsheet. We write it down with them, while they are here to explain it.' },
  { name: '“We are starting from nothing.”', text: 'We begin with a first part that is useful by itself, built so that the next ones are easy to add.' },
]

const questions = [
  { ask: 'Is Orbel ready for a real project?', answer: 'Not for everything yet. Nascent Tech, the team behind Orbel, builds its own products with it, but the first official version is not out. This is why we start with one small part, and the people who make Orbel work on it with you.' },
  { ask: 'An agency made our website. Can it take part?', answer: 'Yes. We build the first part with the people who look after your software, in your company or in your agency.' },
  { ask: 'We have no developer. Can we work together?', answer: 'Yes, but the project will need someone to keep it alive. We will talk about it first, because a project left alone helps nobody.' },
  { ask: 'Why not wait?', answer: 'You can. The framework is free, and your team can try it alone. Starting with us makes sense when a part of your software already costs you time, or when the person who knows its rules may leave.' },
  { ask: 'What will you offer later?', answer: 'Workshops before you build, training and reviews while you build, and priority support once it is live.' },
  { ask: 'What will it cost?', answer: 'It depends on the first part we choose. You will know the price before we begin.' },
]

// How the first project goes.
const steps = [
  'You tell us what your company does, and which part worries you. No technical words needed.',
  'We talk, and choose one part to build. If Orbel is the wrong choice for it, we tell you.',
  'You know the price before we begin.',
  'We build it with your developers or your agency, on your own server.',
]

// What a company asks before it trusts a tool. Each answer is true of the framework itself.
const trust = [
  { name: 'Who can reach your data', text: 'You decide who can see what, and who can change it. Your security team can check these rules before anything goes online.' },
  { name: 'Where it lives', text: 'On the server you choose, in the country you choose.' },
  { name: 'What the software does', text: 'Orbel is open source. Your experts can read all of it, and so can the ones you hire.' },
  { name: 'If we part, or if Orbel stops', text: 'Your project stays on your server and keeps running. The licence lets any developer keep Orbel, change it and look after it.' },
]

</script>

<template>
  <div>
    <SiteHero shape="turned" :title="['Change your software.', 'Keep what works.']" lead="We build one useful part of it with your team, and write down the rules it must keep. Open to a few companies.">
      <a class="o-btn" href="#write">Tell us about your project</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <h2>Does this sound like your company?</h2>
      <FactGrid :facts="moments" wide />
    </section>
    <section class="o-page o-chapter">
      <h2>It starts with a question nobody asked</h2>
      <p class="o-text">This is how one could go with a bike rental shop.</p>
      <dl class="meeting">
        <div v-for="line in meeting" :key="line.words" :class="{ shop: line.who !== 'Orbel' }">
          <dt>{{ line.who }}</dt>
          <dd>{{ line.words }}</dd>
        </div>
      </dl>
      <div class="found">
        <p>Nobody had ever written that hour down. Now it can be a rule, with two tests to keep it.</p>
      </div>
    </section>
    <section class="o-page o-chapter first">
      <h2>What happens after you write</h2>
      <div>
        <ol class="o-steps">
          <li v-for="step in steps" :key="step">{{ step }}</li>
        </ol>
        <h3>What you keep at the end</h3>
        <p class="o-text">One part of your software, running on your server. Its rules, written in the code, with two tests for each refusal. A team that has built it with us and can go on alone.</p>
      </div>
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
    <QuestionList title="Before you write to us" :questions="questions" />
    <NextStep id="write" title="Which part of your software worries you most?" text="Two or three sentences are enough to begin: what your company does, and what goes wrong today." action="Write to us" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
h2 + .o-text {
  margin-top: 8px;
}

.meeting {
  margin-top: 40px;
}

.meeting div {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 10fr);
  align-items: baseline;
  padding: 10px 0;
  color: var(--vp-c-text-2);
}

.meeting .shop {
  margin-bottom: 28px;
  color: var(--vp-c-text-1);
}

.meeting dt {
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

.meeting dd {
  margin: 0;
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
  text-wrap: balance;
}

.found {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 10fr);
}

.found p {
  grid-column: 2;
  max-width: 44ch;
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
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
  gap: clamp(28px, 3vw, 40px) var(--o-gutter);
  margin: 40px 0 0;
}

.trust dt {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.trust dd {
  max-width: 34ch;
  margin: 8px 0 0;
  font-size: var(--t-2);
  letter-spacing: 0;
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
  margin-top: 40px;
}

.later li:nth-child(3) {
  margin-top: 80px;
}

h3 {
  margin-bottom: 12px;
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-text-1);
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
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
