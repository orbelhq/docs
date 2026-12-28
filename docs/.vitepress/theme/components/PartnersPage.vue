<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import { partner } from '../users'
import NextStep from './NextStep.vue'
import OpenQuestions from './OpenQuestions.vue'
import SiteHero from './SiteHero.vue'

// The first project of an agency. Orbel goes with it until the delivery.
const road = ['You show us a project you have to deliver.', 'We say where Orbel helps, and where it does not.', 'Your team builds a first part, with us beside it.', 'You deliver it under your name.']

const services = ['Build your API', 'Replace an old system, part by part', 'Connect your website, your app and the services you pay for', 'Review a project before a big change', 'Train your developers on your own project']

const questions = [
  { ask: 'What does it cost?', answer: 'The terms are not set. We will agree on them with you before anything begins.' },
  { ask: 'Must we know Orbel already?', answer: 'No. Your team needs one of its five languages: PHP, Go, Rust, Node.js or Kotlin.' },
  { ask: 'Will you talk to our clients?', answer: 'No. They stay yours. We answer your developers, and them only.' },
  { ask: 'What do you expect from us?', answer: 'Tell us what was hard on a real project. It helps us choose what to improve.' },
]
</script>

<!-- No condition is decided: the page says who we look for, and why. It speaks to
     the agencies, then to the companies that need a team. -->
<template>
  <div>
    <SiteHero shape="whole" :title="['You deliver.', 'Your name is on it.']" lead="We help your team on its first project. Companies can find a team here too.">
      <a class="o-btn" href="#write">Become a partner</a>
      <a class="o-btn line" href="#companies">Find a team</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <h2 class="o-say">We go with you on the first one. The next is yours.</h2>
      <div class="road">
        <p class="names"><span class="agency">Your agency</span><span class="orbel">Orbel</span></p>
        <ol>
          <li v-for="stop in road" :key="stop">{{ stop }}</li>
        </ol>
      </div>
    </section>
    <OpenQuestions look="lines" title="What agencies ask first." :questions="questions" />
    <section id="companies" class="o-page o-chapter">
      <h2>You are a company, and you need a team</h2>
      <div class="team">
        <div>
          <p class="name">{{ partner.name }}</p>
          <p class="o-text">{{ partner.text }} It is our first partner. Other agencies will join it here.</p>
          <p class="o-text"><a :href="withBase('/companies')">Begin a first project</a></p>
        </div>
        <div>
          <h3>What you can ask a partner</h3>
          <ul>
            <li v-for="service in services" :key="service">{{ service }}</li>
          </ul>
        </div>
      </div>
    </section>
    <NextStep id="write" title="Start with a project you already have." text="Tell us what your agency builds, and in which language. Do not name your client." action="Introduce your agency" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
/* Two lines side by side: the one of the agency goes on, the one of Orbel stops at the delivery. */
.road {
  position: relative;
  margin-top: 40px;
  padding-top: 4.5rem;
}

.road::before,
.road::after {
  position: absolute;
  top: 2.25rem;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--vp-c-text-1);
  content: '';
}

.road::after {
  top: 3rem;
  width: 75%;
  background: var(--o-earth);
}

.names {
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  gap: 24px;
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

.names span::before {
  display: inline-block;
  width: 16px;
  height: 2px;
  margin-right: 8px;
  background: var(--vp-c-text-1);
  vertical-align: 4px;
  content: '';
}

.names .orbel::before {
  background: var(--o-earth);
}

ol,
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

ol {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

ol li {
  padding-right: var(--o-gutter);
  font-size: var(--t-3);
  letter-spacing: -0.012em;
  line-height: 1.4;
  text-wrap: balance;
}

ol li:last-child {
  padding-right: 0;
  font-weight: 500;
}

.team {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 40px var(--o-gutter);
  margin-top: 28px;
}

.name {
  margin-bottom: 12px;
  font-size: var(--t-6);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.team .o-text {
  max-width: 48ch;
}

.team .o-text + .o-text {
  margin-top: 12px;
}

h3 {
  margin-bottom: 8px;
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  font-weight: 400;
  letter-spacing: 0;
  line-height: 1.5;
}

ul li {
  padding: 6px 0;
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

@media (max-width: 860px) {
  .team {
    grid-template-columns: minmax(0, 1fr);
  }

  .road {
    margin-top: 28px;
    padding: 2.75rem 0 0;
  }

  ol {
    position: relative;
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
    padding-left: 36px;
  }

  .road::before,
  .road::after {
    display: none;
  }

  ol::before,
  ol::after {
    position: absolute;
    top: 0;
    left: 0;
    width: 2px;
    height: 100%;
    background: var(--vp-c-text-1);
    content: '';
  }

  ol::after {
    left: 12px;
    height: 72%;
    background: var(--o-earth);
  }
}
</style>
