<script setup lang="ts">
import { contact, contactNote } from '../contact'
import ExchangeFrame from './ExchangeFrame.vue'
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
  { who: 'The rule', words: 'A customer can cancel for free until 6 pm the day before.', strong: true },
]

const moments = [
  { name: '“Nobody dares to touch it.”', text: 'Each change breaks something else. We take one part out of it, put its rules in the code, and rebuild it beside the old one.' },
  { name: '“The AI writes faster than we can read.”', text: 'You want what goes online to be what you decided. A change that breaks a written rule is stopped.' },
  { name: '“Only one person knows how it works.”', text: 'The rule is in their head, or in a spreadsheet. We put it in the software with them, while they are here to explain it.' },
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

// What the company has once the first part is built.
const kept = [
  { who: 'Software', words: 'One part of it, running on your server.' },
  { who: 'Rules', words: 'Written in the code, with two tests for each refusal.' },
  { who: 'Team', words: 'It has built the first part with us, and can go on alone.' },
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
    <SiteHero shape="turned" :title="['Change your software.', 'Keep what works.']" lead="We build one useful part of it with your team, and put the rules it must keep in the code. Open to a few companies.">
      <a class="o-btn" href="#write">Start a project</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <h2>Does this sound like your company?</h2>
      <FactGrid :facts="moments" wide />
    </section>
    <section class="o-page o-chapter">
      <ExchangeFrame
        title="It starts with a question nobody asked."
        text="This is how a first meeting could go, with a bike rental shop."
        note="Nobody had ever said that hour. Now it can be in the code, with two tests to keep it."
        name="A first meeting"
        :lines="meeting"
      />
    </section>
    <section class="o-page o-chapter o-beside">
      <h2>What happens after you write</h2>
      <ol class="o-steps">
        <li v-for="step in steps" :key="step">{{ step }}</li>
      </ol>
    </section>
    <section class="o-page o-chapter">
      <ExchangeFrame title="What you keep at the end." text="The first part is useful by itself. You can stop there, or choose the next one." name="After the first project" :lines="kept" />
    </section>
    <section class="o-page o-chapter">
      <h2 class="o-say">What your security team will want to know.</h2>
      <FactGrid :facts="trust" wide />
    </section>
    <QuestionList title="Before you write to us" :questions="questions" />
    <NextStep id="write" title="Which part of your software worries you most?" text="Two or three sentences are enough to begin: what your company does, and what goes wrong today." action="Write to us" :link="contact" :note="contactNote" />
  </div>
</template>
