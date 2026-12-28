<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import { partner } from '../users'
import ExchangeFrame from './ExchangeFrame.vue'
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
import QuestionList from './QuestionList.vue'
import SiteHero from './SiteHero.vue'

const services = [
  { name: 'Build your API', text: 'From the first conversation to the day it goes online.' },
  { name: 'Put your rules in order', text: 'What is in a spreadsheet, or in the head of one person, goes into the software, with its tests.' },
  { name: 'Replace an old system', text: 'One part after the other, while your business keeps running.' },
  { name: 'Connect what you have', text: 'Your website, your app and the services you already pay for work with the same data.' },
  { name: 'Look at your project', text: 'A second opinion on a project made with Orbel, before a big change.' },
  { name: 'Stay beside your team', text: 'Your developers learn on your own project, then go on without help.' },
]

// A morning in an agency, after the person who built the project has gone.
const call = [
  { who: 'The client', words: 'We want free cancellation until 8 pm now.' },
  { who: 'New developer', words: 'I arrived last week. Where is that rule?' },
  { who: 'The project', words: 'In one place, with its two tests.', strong: true },
  { who: 'New developer', words: 'Changed. The website and the app follow.' },
]

const gains = [
  { name: 'Each project looks like the last', text: 'Your developers move from one client to another and know where to look.' },
  { name: 'The client changes their mind', text: 'You change the rule once, and the website and the app follow.' },
  { name: '“It worked last week”', text: 'A change that breaks a rule your team has written in Orbel is stopped before your client sees it.' },
]

const together = [
  'You tell us what you build, and for whom.',
  'We look at a real project of yours together, and see where Orbel helps and where it does not.',
  'Your team builds a first part, with us beside it.',
  'You deliver it under your name. The client is yours.',
]

const questions = [
  { ask: 'Is there a partner I can hire today?', answer: 'Nascent Tech is the first. Tell us about your project: we are opening a first one to a few companies, with the people who make Orbel.' },
  { ask: 'Do I need a partner to use Orbel?', answer: 'No. The framework is free and open source, and your own developers can build with it.' },
  { ask: 'Will you contact our clients?', answer: 'No. You deliver under your name, and the client is yours.' },
  { ask: 'What does it cost to become a partner?', answer: 'The terms are not set. We will agree on them with you before anything begins.' },
  { ask: 'Must our agency know Orbel already?', answer: 'No. Your team needs to know one of its five languages: PHP, Go, Rust, Node.js or Kotlin. We help it on its first project.' },
]
</script>

<!-- No condition is decided: the page says who we look for, and why. It speaks to
     the agencies, then to the companies that need a team. -->
<template>
  <div>
    <SiteHero shape="whole" :title="['People leave.', 'The rules stay.']" lead="For the agencies that build APIs for their clients. We help your team on its first Orbel project. The client stays yours.">
      <a class="o-btn" href="#write">Become a partner</a>
      <a class="o-btn line" href="#companies">Find a team</a>
    </SiteHero>
    <section id="agencies" class="o-page o-chapter">
      <ExchangeFrame
        title="The developer who knew has gone. The client calls."
        text="The person who takes over finds the rule in the project, not in someone’s memory."
        name="Monday morning"
        :lines="call"
      />
    </section>
    <section class="o-page o-chapter">
      <h2 class="o-say">Start each client project from the same base.</h2>
      <FactGrid :facts="gains" />
    </section>
    <section class="o-page o-chapter o-beside">
      <h2>Your first project, with us beside you</h2>
      <ol class="o-steps">
        <li v-for="step in together" :key="step">{{ step }}</li>
      </ol>
    </section>
    <section class="o-page o-chapter o-beside">
      <h2>What each side will bring</h2>
      <dl class="share">
        <div>
          <dt>You</dt>
          <dd>Your experience with clients, and what you see on their projects. It will help us choose what to improve.</dd>
        </div>
        <div>
          <dt>We</dt>
          <dd>Help for your team on its first project, and direct contact with the people who make Orbel.</dd>
        </div>
      </dl>
    </section>
    <section class="o-page o-chapter o-beside">
      <h2>Our first partner</h2>
      <div class="first">
        <h3>{{ partner.name }}</h3>
        <p class="o-text">{{ partner.text }}</p>
      </div>
    </section>
    <section id="companies" class="o-page o-chapter">
      <h2 class="o-say">You have the project. <span>A partner brings the team that builds it.</span></h2>
      <FactGrid :facts="services" />
      <p class="o-text now">You can also <a :href="withBase('/companies')">begin a first project with us</a>.</p>
    </section>
    <QuestionList title="Before you write to us" :questions="questions" />
    <NextStep id="write" title="Which client project would you start with?" text="Bring one. We look at it together, and tell you where Orbel helps and where it does not." action="Write to us" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
.o-say {
  max-width: 30ch;
}

.o-say span {
  color: var(--vp-c-text-2);
}

.now {
  margin-top: clamp(28px, 3vw, 40px);
}

.share {
  display: grid;
  gap: 28px;
  margin: 0;
}

.share div {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: var(--o-gutter);
}

dt,
dd {
  margin: 0;
  font-size: var(--t-3);
  letter-spacing: 0;
  line-height: 1.5;
}

dt {
  font-weight: 500;
}

.first h3 {
  margin-bottom: 8px;
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.first p + p {
  margin-top: 12px;
}

dd {
  max-width: 48ch;
  text-wrap: pretty;
}

@media (max-width: 760px) {
  .share div {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
  }
}
</style>
