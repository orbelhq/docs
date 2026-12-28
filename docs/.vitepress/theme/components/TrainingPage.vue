<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import NextStep from './NextStep.vue'
import QuestionList from './QuestionList.vue'
import SiteHero from './SiteHero.vue'

// What each person will be able to do after the courses.
const program = [
  {
    name: 'For the business',
    lessons: ['Say a rule in one sentence', 'Find the case nobody thought of', 'Decide what happens when two rules meet', 'Check that the software does what you decided', 'Ask an AI agent for a change, and judge the result'],
  },
  {
    name: 'For the code',
    lessons: ['Build a first API, from the rule to the answer', 'Let customers sign in, and give each one the right access', 'Send messages and do work later', 'Work with an AI agent without losing a rule', 'Put a project online, and keep it healthy'],
  },
]

const questions = [
  { ask: 'When do the courses open?', answer: 'No date is set. The documentation comes first, and it is free.' },
  { ask: 'Do I need to know how to code?', answer: 'Not for the business part. It is made for the people who decide: a manager, a product owner, the person who answers customers.' },
  { ask: 'Can we train on our own project?', answer: 'Yes, that is what we plan for companies. The person who knows the business and the person who writes the code will work on it together.' },
]

// The words of an unclear rule. The two that are not clear carry their question.
// It works with style only: a chosen word shows what is wrong with it, and both together show the clear rule.
const words = [
  { text: 'Regular', question: 'Regular: after how many rentals?', id: 'who' },
  { text: 'customers' },
  { text: 'can' },
  { text: 'cancel' },
  { text: 'for' },
  { text: 'free' },
  { text: 'until' },
  { text: 'late.', question: 'Late: until what time, and on which day?', id: 'when' },
]
</script>

<template>
  <div>
    <SiteHero shape="steps" :title="['Say the rule clearly.', 'Then build it.']" lead="Courses for the people who decide, and the people who write the code. They open later. The documentation is free today.">
      <a class="o-btn" :href="withBase('/docs')">Read the documentation</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <div class="exercise">
      <h2>A bike rental shop gives you this rule. Two of its words are not clear enough. Choose them.</h2>
      <p class="rule">
        <template v-for="word in words" :key="word.text"><label :class="{ unclear: word.id }"><input class="o-choice" type="checkbox" :class="word.id ?? 'fine'" />{{ word.text }}</label>{{ ' ' }}</template>
      </p>
      <div class="found o-panel" role="status">
        <p class="hint o-text">Left like this, your developer has to guess.</p>
        <template v-for="word in words" :key="word.text"><p v-if="word.question" class="o-text" :class="'q-' + word.id">{{ word.question }}</p></template>
        <p class="clear">After five rentals, a customer can cancel for free until 6 pm the day before.</p>
        <p class="clear-note o-text">Now the manager, the developer and the AI agent read the same rule, and it can be built.</p>
      </div>
      </div>
    </section>
    <section class="o-page o-chapter">
      <h2>What you will be able to do</h2>
      <div class="program">
        <div v-for="part in program" :key="part.name">
          <h3>{{ part.name }}</h3>
          <ul>
            <li v-for="lesson in part.lessons" :key="lesson">{{ lesson }}</li>
          </ul>
        </div>
      </div>
    </section>
    <QuestionList title="Questions about the courses" :questions="questions" />
    <NextStep title="Which rule does your team explain again and again?" text="Tell us, and tell us who you would like to train. We are preparing the courses now." action="Write to us" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
.exercise {
  text-align: center;
}

.exercise h2 {
  max-width: 34ch;
  margin: 0 auto;
}

.rule {
  margin-top: clamp(32px, 4vw, 56px);
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
  text-wrap: balance;
}

label {
  display: inline-block;
  border-bottom: 3px solid transparent;
  cursor: pointer;
}

label:hover {
  border-color: var(--vp-c-divider);
}

label:has(.fine:checked) {
  opacity: 0.8;
}

label.unclear:has(:checked) {
  border-color: var(--vp-c-text-1);
}

label:has(:focus-visible) {
  outline: 2px solid var(--vp-c-text-1);
  outline-offset: 4px;
}

.found {
  display: grid;
  align-content: center;
  min-height: 220px;
  margin-top: 40px;
}

.clear {
  max-width: 24ch;
  margin: 0 auto 16px;
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
  text-wrap: balance;
}

.exercise:not(:has(.who:checked)) .q-who,
.exercise:not(:has(.when:checked)) .q-when,
.exercise:has(.who:checked) .hint,
.exercise:has(.when:checked) .hint,
.exercise:not(:has(.who:checked):has(.when:checked)) .clear,
.exercise:not(:has(.who:checked):has(.when:checked)) .clear-note,
.exercise:has(.who:checked):has(.when:checked) .q-who,
.exercise:has(.who:checked):has(.when:checked) .q-when {
  display: none;
}

.program {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 48px var(--o-gutter);
  margin-top: 40px;
}

h3 {
  margin-bottom: 8px;
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

ul {
  padding: 0;
  list-style: none;
}

li {
  padding: 14px 0;
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

@media (max-width: 760px) {
  .program {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
