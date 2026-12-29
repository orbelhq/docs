<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import { languagePages } from '../languages'
import { partner } from '../users'
import MoreLink from './MoreLink.vue'
import NextStep from './NextStep.vue'
import OpenQuestions from './OpenQuestions.vue'
import SiteHero from './SiteHero.vue'
import SitePart from './SitePart.vue'

const chain = [
  { name: 'Your client', text: 'Signs with you' },
  { name: 'Your agency', text: 'Leads the project, and delivers it' },
  { name: 'Orbel', text: 'Helps your developers' },
]

// Three projects of one agency, each in its own language.
const clients = [
  { name: 'One client', language: 'PHP' },
  { name: 'The next', language: 'Go' },
  { name: 'Another', language: 'Kotlin' },
]

const answers = [
  { ask: 'Who owns the code?', answer: 'You do.' },
  { ask: 'Do we pay for Orbel?', answer: 'No, it is free.' },
  { ask: 'Where will it run?', answer: 'Where you choose.' },
  { ask: 'Can another team take over?', answer: 'Yes, at any time.' },
]

// The first project of an agency. Orbel goes with it until the delivery.
const road = ['You show us a project you have to deliver.', 'We say where Orbel helps, and where it does not.', 'Your team builds a first part, with us beside it.', 'You deliver it.']

const questions = [
  { ask: 'What does it cost to be a partner?', answer: 'The terms are not set. We will agree on them with you before anything begins.' },
  { ask: 'Must we know Orbel already?', answer: 'No. Your team needs one of its five languages: PHP, Go, Rust, Node.js or Kotlin.' },
  { ask: 'Must we use Orbel for every client?', answer: 'No. Use it where it helps, and keep your other tools.' },
  { ask: 'Will you send us clients?', answer: 'We promise none. We will list your agency on this page, where companies can see it.' },
  { ask: 'We are two people. Is that enough?', answer: 'Yes. What counts is a real project to deliver.' },
  { ask: 'What do you expect from us?', answer: 'Tell us what was hard on a real project. It helps us choose what to improve.' },
]
</script>

<!-- No condition is decided: the page says who we look for, and why. It speaks to
     the agencies first, and to the companies that need a team after them. -->
<template>
  <div>
    <SiteHero shape="whole" :title="['Build for your clients.', 'We help you start.']" lead="For the agencies that build APIs. Your clients stay yours, and so does your name.">
      <a class="o-btn" href="#write">Become a partner</a>
      <a class="o-btn line" href="#companies">Find a team</a>
    </SiteHero>

    <SitePart name="Your place" title="Your client knows you. We stay behind." text="You sell, you decide, you deliver under your name. We answer your developers, and only them.">
      <template #object>
        <ol class="chain">
          <li v-for="link in chain" :key="link.name"><strong>{{ link.name }}</strong><span class="o-text">{{ link.text }}</span></li>
        </ol>
      </template>
    </SitePart>

    <SitePart night name="Every project" title="New client. Same way of working." text="Each project can use another language. Your developers still find each thing in the same place, so they can move from one client to the next.">
      <p class="languages"><a v-for="{ name, link } in languagePages" :key="name" :href="withBase(link)">{{ name }}</a></p>
      <template #object>
        <div class="base">
          <ul>
            <li v-for="client in clients" :key="client.name"><span class="o-note">{{ client.name }}</span><strong>{{ client.language }}</strong></li>
          </ul>
          <p>One way of working</p>
        </div>
      </template>
    </SitePart>

    <SitePart name="Your next meeting" title="Good answers for your client." text="A client worries about being locked in. With Orbel, your answers are short.">
      <template #object>
        <dl class="answers">
          <div v-for="line in answers" :key="line.ask"><dt>{{ line.ask }}</dt><dd>{{ line.answer }}</dd></div>
        </dl>
      </template>
    </SitePart>

    <SitePart name="The first project" title="We go with you on the first one." text="Bring a project you have to deliver. We help your team until you deliver it.">
      <a class="o-btn" href="#write">Become a partner</a>
      <template #object>
        <div class="road">
          <p class="who"><span>Your agency</span><span>Orbel</span></p>
          <ol>
            <li v-for="stop in road" :key="stop">{{ stop }}</li>
          </ol>
        </div>
      </template>
    </SitePart>

    <SitePart id="companies" name="Find a team" title="You are a company, and you look for a team?" text="The agencies that join us will be listed here. Today, you can work with the team that makes Orbel.">
      <MoreLink link="/companies" name="See how a first project goes" />
      <template #object>
        <div class="entry">
          <p class="big">{{ partner.name }}</p>
          <dl>
            <div><dt>What it does</dt><dd>Makes Orbel, and builds its own products with it</dd></div>
            <div><dt>First projects</dt><dd class="o-open">Open to a few companies</dd></div>
          </dl>
        </div>
      </template>
    </SitePart>

    <OpenQuestions title="Before you join." :questions="questions" />
    <NextStep id="write" title="Introduce your agency." text="Tell us what you build, in which language, and the project you have in mind. Do not name your client." action="Become a partner" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
/* You stand between your client and Orbel, larger than both. */
.chain li {
  position: relative;
  display: grid;
  gap: 4px;
  padding: 0 0 36px 40px;
}

.chain li:last-child {
  padding-bottom: 0;
}

.chain li::before {
  position: absolute;
  top: 10px;
  left: 0;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: var(--vp-c-text-1);
  content: '';
}

.chain li:last-child::before {
  background: var(--o-band);
}

.chain li:not(:last-child)::after {
  position: absolute;
  top: 16px;
  bottom: -16px;
  left: 6px;
  border-left: 1px solid var(--vp-c-text-1);
  content: '';
}

.chain li:nth-child(2)::after {
  border-left: 1px dashed var(--o-control);
}

.chain strong {
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.chain li:nth-child(2) strong {
  font-size: calc(var(--o-display) * 0.75);
  letter-spacing: -0.045em;
  line-height: 1.05;
}

.chain li:nth-child(2)::before {
  top: calc(var(--o-display) * 0.4 - 6px);
}

.languages {
  display: flex;
  flex-wrap: wrap;
  gap: 0 24px;
  margin-top: 16px;
}

.languages a {
  padding: 10px 0;
  font-size: var(--t-2);
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.5;
  text-decoration: underline;
  text-decoration-color: var(--o-control);
  text-underline-offset: 4px;
}

.languages a:hover {
  text-decoration-color: currentColor;
}

/* Three projects on the same ground. */
.base ul {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: end;
  gap: 16px;
  padding-inline: 16px;
}

.base li {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 168px;
  padding: 20px;
  border: 1px solid var(--vp-c-text-1);
  border-bottom: 0;
  border-radius: var(--o-radius) var(--o-radius) 0 0;
}

.base li:nth-child(2) {
  min-height: 216px;
}

.base li:nth-child(3) {
  min-height: 136px;
}

.base strong {
  font-size: min(var(--t-5), 7.4vw);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.base > p {
  padding: 28px;
  border-radius: var(--o-radius);
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.answers div {
  padding: 24px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.answers div:first-child {
  padding-top: 0;
  border: 0;
}

.answers div:last-child {
  padding-bottom: 0;
}

dt {
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

.answers dd {
  margin-top: 4px;
  font-size: clamp(2rem, 3.6vw, 3.25rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1.1;
}

/* Two lines go down together: the one of the agency reaches the delivery, the one of Orbel stops before it. */
.who {
  display: flex;
  gap: 24px;
  margin-bottom: 20px;
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

.who span {
  display: flex;
  align-items: center;
  gap: 8px;
}

.who span::before {
  width: 6px;
  height: 20px;
  background: var(--vp-c-text-1);
  content: '';
}

.who span:last-child::before {
  background: var(--o-band);
}

.road ol {
  position: relative;
  display: grid;
  gap: 40px;
  padding-left: 56px;
}

.road ol::before,
.road ol::after {
  position: absolute;
  top: 0;
  left: 0;
  width: 6px;
  height: 100%;
  background: var(--vp-c-text-1);
  content: '';
}

.road ol::after {
  left: 14px;
  height: calc(100% - 72px);
  background: var(--o-band);
}

.road li {
  max-width: 24ch;
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.entry {
  padding: 32px;
  border: 1px solid var(--vp-c-text-1);
  border-radius: var(--o-radius);
}

.big {
  font-size: calc(var(--o-display) * 0.6);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1.05;
}

.entry dl {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin-top: 40px;
}

.entry dd {
  margin-top: 4px;
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

@media (max-width: 860px) {
  .base ul {
    gap: 8px;
    padding-inline: 8px;
  }

  .base li {
    padding: 12px;
  }

  .entry {
    padding: 24px;
  }
}
</style>
