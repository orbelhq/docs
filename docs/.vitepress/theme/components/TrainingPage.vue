<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import NextStep from './NextStep.vue'
import OpenQuestions from './OpenQuestions.vue'
import SiteHero from './SiteHero.vue'
import SitePart from './SitePart.vue'

// The project of the second course, after each of its four parts.
const grows = ['It answers.', 'It knows who is asking.', 'It sends messages, and does slow work in the background.', 'It is online, and you keep it healthy.']

const table = [
  { who: 'The shop manager', says: 'A customer can change the delivery address.' },
  { who: 'The developer', says: 'Even after the parcel has left?' },
  { who: 'The shop manager', says: 'No. Then they call us.' },
]

const day = [
  { moment: 'Morning', work: 'Choose one real need, and write it clearly.' },
  { moment: 'Midday', work: 'Exchange your requests, and find what is missing.' },
  { moment: 'Afternoon', work: 'Build it, alone or with an AI agent.' },
  { moment: 'Before leaving', work: 'Try it together, and note what comes next.' },
]

const questions = [
  { ask: 'When will the courses open?', answer: 'No date is set. The status page will say when they do.' },
  { ask: 'What will they cost?', answer: 'The prices are not set. The documentation is free.' },
  { ask: 'Which course should I take?', answer: 'If you decide what the software does, the first. If you write it, the second. If you do both, begin with the first.' },
  { ask: 'Must we know Orbel already?', answer: 'No. Developers need one of the five languages. The others need only their knowledge of the business.' },
  { ask: 'At our office, or online?', answer: 'This is not decided. Tell us what suits your team.' },
]
</script>

<template>
  <div>
    <SiteHero shape="steps" :title="['Learn to ask clearly.', 'Then to build it.']" lead="Courses for the people who decide, and the people who write the code. They open later.">
      <a class="o-btn" href="#decide">See the two courses</a>
    </SiteHero>

    <SitePart id="decide" name="For those who decide" title="Say it so that nobody has to guess." text="For managers, product owners and the people who answer customers. You will learn to find the case nobody mentioned, and to judge what an AI agent made. No code.">
      <template #object>
        <div class="request">
          <p class="o-example">Example of a request, corrected</p>
          <p class="sentence"><span><ins>After five orders,</ins> <del>regular</del> customers can return an order <del>for a few days.</del></span> <ins>within 14 days of its delivery.</ins></p>
          <p class="o-text">And if the parcel arrives broken? Nobody had asked.</p>
        </div>
      </template>
    </SitePart>

    <SitePart name="For those who code" title="Build one API, from empty to online." text="For developers who know PHP, Go, Rust, Node.js or Kotlin. Orbel can be new to you. Each lesson will add to the same project.">
      <template #object>
        <ol class="grows">
          <li v-for="stage in grows" :key="stage">{{ stage }}</li>
        </ol>
      </template>
    </SitePart>

    <SitePart night name="Together" title="Put both people at the same table." text="For companies, we plan to work on a real project of yours. The person who knows the business will talk with the person who writes the code.">
      <template #object>
        <div>
          <p class="o-example">Example of a talk</p>
          <dl class="talk">
            <div v-for="line in table" :key="line.says"><dt>{{ line.who }}</dt><dd>{{ line.says }}</dd></div>
          </dl>
        </div>
      </template>
    </SitePart>

    <SitePart name="A day" title="Come with a problem. Work on a first part." text="We are preparing days with more practice than slides. This is how one could go.">
      <template #object>
        <dl class="day">
          <div v-for="part in day" :key="part.moment"><dt>{{ part.moment }}</dt><dd>{{ part.work }}</dd></div>
        </dl>
      </template>
    </SitePart>

    <SitePart name="Before the courses" title="Begin this week, for free." text="You do not have to wait for us. This is open today.">
      <a class="o-btn" :href="withBase('/docs')">Read the documentation</a>
      <template #object>
        <p class="now">Read <a :href="withBase('/docs')">the guide of your language</a>. Follow what we learn on <a :href="withBase('/blog/')">the blog</a>. Then <a :href="contact">ask us what you want to know</a>, on a public GitHub page.</p>
      </template>
    </SitePart>

    <OpenQuestions title="Before you sign up a team." :questions="questions" />
    <NextStep title="What should your team learn first?" text="Tell us who they are, and what slows them down. We will prepare the courses with your answers." action="Suggest a course" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
/* A sentence corrected by hand: what leaves is crossed out, what arrives is in colour. */
.sentence {
  margin-top: 16px;
  font-size: clamp(1.75rem, 3.2vw, 2.75rem);
  font-weight: 500;
  letter-spacing: -0.035em;
  line-height: 1.35;
}

.sentence del {
  color: var(--vp-c-text-2);
  text-decoration-thickness: 2px;
}

.sentence ins {
  color: var(--o-earth);
  text-decoration: none;
}

.request .o-text {
  margin-top: 24px;
}

/* The project grows with each part of the course. */
.grows {
  display: grid;
  gap: 8px;
}

.grows li {
  display: flex;
  align-items: center;
  min-height: 72px;
  padding: 12px 24px;
  border: 1px solid var(--vp-c-text-1);
  border-radius: var(--o-radius);
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.grows li:nth-child(1) {
  width: 46%;
}

.grows li:nth-child(2) {
  width: 64%;
}

.grows li:nth-child(3) {
  width: 82%;
}

.grows li:nth-child(4) {
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
}

.talk div {
  margin-top: 28px;
}

.talk div:first-child {
  margin-top: 16px;
}

.talk div:nth-child(2) {
  padding-left: 25%;
}

dt {
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

.talk dd {
  margin-top: 4px;
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.day div {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 5fr);
  align-items: baseline;
  gap: 4px 24px;
  padding: 24px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.day div:first-child {
  padding-top: 0;
  border: 0;
}

.day div:last-child {
  padding-bottom: 0;
}

.day dd {
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.now {
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.4;
}

.now a {
  text-decoration: underline;
  text-decoration-color: var(--o-leaf);
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
}

.now a:hover {
  color: var(--o-leaf);
}

@media (max-width: 860px) {
  .day div {
    grid-template-columns: minmax(0, 1fr);
  }

  .grows li:nth-child(1) {
    width: 64%;
  }

  .grows li:nth-child(2) {
    width: 76%;
  }

  .grows li:nth-child(3) {
    width: 88%;
  }
}
</style>
