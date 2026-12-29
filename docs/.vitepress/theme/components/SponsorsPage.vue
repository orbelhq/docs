<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact } from '../contact'
import { levels, sponsorLink, sponsors } from '../sponsors'
import MoreLink from './MoreLink.vue'
import NextStep from './NextStep.vue'
import OpenQuestions from './OpenQuestions.vue'
import SiteHero from './SiteHero.vue'
import SitePart from './SitePart.vue'

const work = [
  { name: 'Write', text: 'The framework, in five languages.' },
  { name: 'Correct', text: 'What you, and others, report.' },
  { name: 'Explain', text: 'One guide for each language.' },
]

// From the first place of the page to the last one.
const places = [...levels].reverse()

const questions = [
  { ask: 'Can we stop?', answer: 'Yes, at any time, from your GitHub account.' },
  { ask: 'Will our name appear at once?', answer: 'We ask you first. It appears when you say yes.' },
  { ask: 'Does a sponsor choose what comes next?', answer: 'No. We read every request in the same way.' },
  { ask: 'Does it include help with our project?', answer: 'No. For that, start a project with us: see Companies.' },
]
</script>

<template>
  <div>
    <SiteHero shape="dome" :title="['Orbel is free.', 'The work takes time.']" lead="Your support gives the people who make it more time to work on it.">
      <a class="o-btn" :href="sponsorLink">Become a sponsor</a>
    </SiteHero>

    <SitePart name="For everyone" title="The framework stays the same for everyone." text="Orbel is open source, under the MIT license. Sponsors help it move forward, and everyone receives the result.">
      <template #object>
        <div class="shared">
          <p class="all">Everyone</p>
          <p class="o-line">Every feature, the documentation, the corrections.</p>
          <p class="o-text"><strong>Sponsors</strong> A name on this page, from $25 a month.</p>
        </div>
      </template>
    </SitePart>

    <SitePart name="The work" title="What your support gives time to." text="A framework is never finished. Languages change, people find faults, and a page that is clear to us is not always clear to you.">
      <MoreLink link="/status" name="See what is ready" />
      <template #object>
        <ul class="work">
          <li v-for="task in work" :key="task.name"><strong>{{ task.name }}</strong><span class="o-text">{{ task.text }}</span></li>
        </ul>
      </template>
    </SitePart>

    <section v-if="sponsors.length" class="o-page o-part">
      <p class="o-mark">Our sponsors</p>
      <ul class="names">
        <li v-for="sponsor in sponsors" :key="sponsor.name">
          <a v-if="sponsor.link" :href="sponsor.link">{{ sponsor.name }}</a><template v-else>{{ sponsor.name }}</template>
        </li>
      </ul>
    </section>

    <SitePart id="levels" name="Amounts" title="Choose what you give each month." text="Each amount has its place on this page. You sign up on GitHub with the account you already have.">
      <a class="o-btn" :href="sponsorLink">Sponsor on GitHub</a>
      <template #object>
        <ul class="wall">
          <li v-for="level in places" :key="level.name">
            <p><strong>{{ level.name }}</strong><span>{{ level.amount }} a month</span></p>
            <p class="o-text">{{ level.text }}</p>
          </li>
        </ul>
      </template>
    </SitePart>

    <SitePart night name="Companies" title="Ask your company to take part." text="If your team builds with Orbel, its future matters to your product. Here is a message you can send today.">
      <template #object>
        <blockquote>
          <p>Hello,</p>
          <p>We build with Orbel. It is free and open source. For $100 a month, we can give its makers more time to work on it, and our logo will be on their sponsors page.</p>
          <p>Can we do it?</p>
        </blockquote>
      </template>
    </SitePart>

    <SitePart name="Without money" title="Your time helps too." text="Tell us where you got lost. It shows us what to repair first.">
      <template #object>
        <ul class="time">
          <li><strong>A minute</strong><span>Show Orbel to someone who could need it.</span></li>
          <li><strong>An hour</strong><span>Read a <a :href="withBase('/docs')">guide</a>, and <a :href="contact">tell us what was hard</a>, on a public GitHub page.</span></li>
          <li><strong>An evening</strong><span>Correct a page on <a href="https://github.com/orbelhq/docs">GitHub</a>.</span></li>
        </ul>
      </template>
    </SitePart>

    <OpenQuestions title="Before you sponsor." :questions="questions" />
    <NextStep title="Give Orbel more time." text="From $5 a month, on GitHub." action="Become a sponsor" :link="sponsorLink" />
  </div>
</template>

<style scoped>
.all {
  font-size: clamp(4rem, 9.4vw, 8.5rem);
  font-weight: 500;
  letter-spacing: -0.06em;
  line-height: 0.95;
}

.shared .o-line {
  margin-top: 24px;
}

.shared .o-text {
  margin-top: 32px;
}

.shared strong {
  margin-right: 8px;
  color: var(--o-earth);
  font-weight: 500;
}

.work li {
  display: grid;
  gap: 8px;
}

.work li + li {
  margin-top: 32px;
}

.work strong {
  font-size: calc(var(--o-display) * 0.75);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1;
}

.names {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 48px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

/* The page of the sponsors, with the place of each amount: the first one is the largest. */
.wall {
  border: 1px solid var(--vp-c-text-1);
  border-radius: var(--o-radius);
}

.wall li {
  padding: 20px 28px;
  border-top: 1px solid var(--vp-c-divider);
}

.wall li:first-child {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 208px;
  padding-block: 28px;
  border: 0;
}

.wall li:nth-child(2) {
  padding-block: 28px;
}

.wall li p:first-child {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 16px;
}

.wall strong {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.wall li:first-child strong {
  font-size: clamp(2rem, 3.6vw, 3.25rem);
  letter-spacing: -0.045em;
  line-height: 1.1;
}

.wall li:nth-child(2) strong {
  font-size: var(--t-5);
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.wall span {
  font-size: var(--t-2);
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.5;
}

blockquote {
  margin: 0;
  padding: 32px;
  border-radius: 0 var(--o-radius) var(--o-radius) var(--o-radius);
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
  font-size: var(--t-4);
  letter-spacing: -0.028em;
  line-height: 1.4;
}

blockquote p + p {
  margin-top: 20px;
}

.time li {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  align-items: baseline;
  gap: 4px 24px;
  padding: 24px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.time li:first-child {
  padding-top: 0;
  border: 0;
}

.time li:last-child {
  padding-bottom: 0;
}

.time strong {
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.time span {
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

.time a {
  text-decoration: underline;
  text-decoration-color: var(--o-control);
  text-underline-offset: 4px;
}

@media (max-width: 600px) {
  .time li {
    grid-template-columns: minmax(0, 1fr);
  }

  .wall li {
    padding-inline: 20px;
  }

  blockquote {
    padding: 24px;
  }
}
</style>
