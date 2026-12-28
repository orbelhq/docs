<script setup lang="ts">
import { contact, contactNote } from '../contact'
import MoreLink from './MoreLink.vue'
import NextStep from './NextStep.vue'
import OpenQuestions from './OpenQuestions.vue'
import SiteHero from './SiteHero.vue'

// The first project of an agency. Orbel goes with it until the delivery.
const road = ['You show us a project you have to deliver.', 'We say where Orbel helps, and where it does not.', 'Your team builds a first part, with us beside it.', 'You deliver it under your name.']

const questions = [
  { ask: 'What does it cost?', answer: 'The terms are not set. We will agree on them with you before anything begins.' },
  { ask: 'Must we know Orbel already?', answer: 'No. Your team needs one of its five languages: PHP, Go, Rust, Node.js or Kotlin.' },
  { ask: 'Will you talk to our clients?', answer: 'No. They stay yours. We answer your developers, and them only.' },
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
    <section class="o-page o-chapter">
      <h2 class="o-say">We start together. You deliver.</h2>
      <div class="road">
        <p class="names"><span class="agency">Your agency</span><span class="orbel">Orbel</span></p>
        <ol>
          <li v-for="stop in road" :key="stop">{{ stop }}</li>
        </ol>
      </div>
    </section>
    <OpenQuestions look="lines" title="Before you join." :questions="questions" />
    <section id="companies" class="o-page o-chapter o-title">
      <h2 class="o-say">You are a company, and you look for a team?</h2>
      <div>
        <p class="o-text">Nascent Tech, the team behind Orbel, is the first one. The agencies that join us will be listed here.</p>
        <MoreLink link="/companies" name="See how a first project goes" />
      </div>
    </section>
    <NextStep id="write" title="Introduce your agency." text="Tell us what your agency builds, and in which language. Do not name your client." action="Become a partner" :link="contact" :note="contactNote" />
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
  background: var(--o-band);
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
  background: var(--o-band);
}

ol {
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

@media (max-width: 860px) {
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
    background: var(--o-band);
  }
}
</style>
