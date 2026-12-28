<script setup lang="ts">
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
    <section class="o-page o-chapter">
      <div class="o-title">
        <h2 class="o-say">It begins with a clear request.</h2>
        <p class="o-text">A sentence that leaves a doubt gives software that guesses. The first course teaches you to find the doubt, before a developer or an AI agent writes the code.</p>
      </div>
      <dl class="request">
        <div>
          <dt>Before</dt>
          <dd><mark>Regular</mark> customers can return an order for <mark class="whole">a few</mark> days.</dd>
        </div>
        <div>
          <dt>After the course</dt>
          <dd>After <mark>five</mark> orders, a customer can return an order within <mark>14</mark> days of its delivery.</dd>
        </div>
      </dl>
    </section>
    <section class="o-page o-chapter o-title">
      <h2 class="o-say">Work on your own project.</h2>
      <p class="o-text">For companies, we plan to work on a real project of yours. The person who knows the business and the person who writes the code will sit at the same table.</p>
    </section>
    <NextStep title="Tell us what your team needs." text="The courses are not open, and no date is set. Your message helps us prepare them. Until then, the documentation is free." action="Suggest a course" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
.request {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 40px var(--o-gutter);
  margin: 40px 0 0;
}

.request div {
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-divider);
}

dt {
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

dd {
  max-width: 34ch;
  margin: 12px 0 0;
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.5;
}

mark {
  border-bottom: 2px solid var(--vp-c-text-1);
  background: none;
  color: inherit;
}

.whole {
  white-space: nowrap;
}

.courses {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 40px var(--o-gutter);
  margin-top: 40px;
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

@media (max-width: 760px) {
  .courses,
  .request {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
