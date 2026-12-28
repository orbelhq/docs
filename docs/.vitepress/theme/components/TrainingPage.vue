<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import NextStep from './NextStep.vue'
import SiteHero from './SiteHero.vue'

// What each person will be able to do after the courses.
const courses = [
  {
    name: 'For those who decide',
    text: 'A manager, a product owner, the person who answers customers. No code.',
    lessons: ['Say what you want in one sentence', 'Find the case nobody mentioned', 'Check that the software does what you decided', 'Judge what an AI agent made'],
  },
  {
    name: 'For those who code',
    text: 'You know PHP, Go, Rust, Node.js or Kotlin. Orbel is new to you.',
    lessons: ['Build a first API', 'Let customers sign in, each with the right access', 'Send messages, and do work later', 'Put a project online, and keep it healthy'],
  },
]
</script>

<template>
  <div>
    <SiteHero shape="steps" :title="['Learn to ask clearly.', 'Then to build it.']" lead="Courses for the people who decide, and the people who write the code. They open later.">
      <a class="o-btn" href="#courses">See the two courses</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <h2>What does this sentence forget to say?</h2>
      <p class="sentence"><mark>Regular</mark> customers can return an order for <mark>a few</mark> days.</p>
      <dl>
        <div>
          <dt>Regular</dt>
          <dd>After how many orders?</dd>
        </div>
        <div>
          <dt>A few</dt>
          <dd>How many days, and counted from when?</dd>
        </div>
      </dl>
      <p class="answer">After <strong>five</strong> orders, a customer can return an order within <strong>14</strong> days of its delivery.</p>
      <p class="o-text">Now your developer, or an AI agent, does not have to guess. The first course begins here.</p>
    </section>
    <section id="courses" class="o-page o-chapter">
      <h2 class="o-say">Two courses, for two kinds of people.</h2>
      <div class="courses">
        <div v-for="course in courses" :key="course.name">
          <h3>{{ course.name }}</h3>
          <p class="o-text">{{ course.text }}</p>
          <ul>
            <li v-for="lesson in course.lessons" :key="lesson">{{ lesson }}</li>
          </ul>
        </div>
      </div>
    </section>
    <section class="o-page o-chapter o-beside">
      <h2>Bring your own project</h2>
      <div class="own o-text">
        <p>For companies, we plan to work on a real project of yours. The person who knows the business and the person who writes the code will sit at the same table.</p>
        <p>No date is set. Until then, your developers can <a :href="withBase('/docs')">read the documentation</a>, for free.</p>
      </div>
    </section>
    <NextStep title="What does your team explain again and again?" text="Tell us, and tell us who you would like to train. We are preparing the courses now." action="Suggest a course" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
.sentence {
  max-width: 24ch;
  margin-top: 28px;
  font-size: var(--t-6);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.35;
}

mark {
  border-bottom: 3px solid var(--o-earth);
  background: none;
  color: inherit;
}

dl {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 72px;
  margin: 28px 0 0;
}

dt {
  color: var(--o-earth);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

dd {
  margin: 0;
  font-size: var(--t-3);
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.answer {
  max-width: 44ch;
  margin: 48px 0 12px;
  padding-top: 40px;
  border-top: 1px solid var(--vp-c-divider);
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.5;
}

.answer strong {
  border-bottom: 3px solid var(--o-leaf);
  font-weight: inherit;
}

.courses {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 40px;
}

.courses > div {
  padding-right: clamp(24px, 4vw, 56px);
}

.courses > div + div {
  padding: 0 0 0 clamp(24px, 4vw, 56px);
  border-left: 1px solid var(--vp-c-divider);
}

h3 {
  margin-bottom: 8px;
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.courses .o-text {
  max-width: 44ch;
}

ul {
  margin: 20px 0 0;
  padding: 0;
  list-style: none;
}

li {
  padding: 10px 0;
  border-top: 1px solid var(--vp-c-divider);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

.own {
  max-width: 62ch;
}

.own p + p {
  margin-top: 16px;
}

@media (max-width: 760px) {
  .courses {
    grid-template-columns: minmax(0, 1fr);
    gap: 40px;
  }

  .courses > div,
  .courses > div + div {
    padding: 0;
    border: 0;
  }
}
</style>
