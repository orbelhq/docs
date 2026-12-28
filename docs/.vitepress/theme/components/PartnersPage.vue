<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact } from '../contact'
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
import QuestionList from './QuestionList.vue'
import SiteHero from './SiteHero.vue'

const services = [
  { name: 'Build your API', text: 'From the first conversation to the day it goes online.' },
  { name: 'Put your rules in order', text: 'What is in a spreadsheet, or in the head of one person, is written down and protected.' },
  { name: 'Replace an old system', text: 'One part after the other, while your business keeps running.' },
  { name: 'Connect what you have', text: 'Your website, your app and the services you already pay for work with the same data.' },
  { name: 'Look at your project', text: 'A second opinion on a project made with Orbel, before a big change.' },
  { name: 'Stay beside your team', text: 'Your developers learn on your own project, then go on without help.' },
]

const gains = [
  { name: 'People change, the project goes on', text: 'The person who takes over finds the rules of your client in the project, not in someone’s memory.' },
  { name: 'The client changes their mind', text: 'You change the rule once, and the website and the app follow.' },
  { name: 'Fewer calls on Monday', text: 'A change that breaks a rule your team has written in Orbel is stopped before it goes online.' },
]

const together = [
  'You tell us what you build, and for whom.',
  'We look at a real project of yours together, and see where Orbel helps and where it does not.',
  'Your team builds a first part, with us beside it.',
  'You deliver it under your name. The client is yours.',
]

const questions = [
  { ask: 'Is there a partner I can hire today?', answer: 'Not yet. We are looking for the first ones. If you have a project now, tell us about it: we are opening a first project to a few companies, with the people who make Orbel.' },
  { ask: 'Do I need a partner to use Orbel?', answer: 'No. The framework is free and open source, and your own developers can build with it.' },
  { ask: 'What does it cost to become a partner?', answer: 'The terms are not set. We will agree on them with you before anything begins.' },
  { ask: 'Must our agency know Orbel already?', answer: 'No. Your team needs to know one of its five languages: PHP, Go, Rust, Node.js or Kotlin. We help it on its first project.' },
]
</script>

<!-- No partner is announced, and no condition is decided: the page says who we look for, and why. It speaks to the
     companies that need a team, then to the agencies. -->
<template>
  <div>
    <SiteHero shape="whole" :title="['Orbel', 'Partners']" lead="The agencies that will build with Orbel, for the companies that need a team.">
      <a class="o-btn" href="#agencies">Become a partner</a>
      <a class="o-btn line" href="#companies">Find a team</a>
    </SiteHero>
    <section id="companies" class="o-page o-chapter">
      <h2 class="o-say">You have the project. <span>A partner will bring the team that builds it.</span></h2>
      <FactGrid :facts="services" />
      <p class="o-text now">No partner is announced yet. If your project cannot wait, <a :href="withBase('/companies')">begin it with us</a>.</p>
    </section>
    <section id="agencies" class="o-page o-chapter">
      <div class="o-panel">
        <h2 class="o-say">You are an agency? Start each client project from the same base.</h2>
        <FactGrid :facts="gains" />
      </div>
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
      <h2>How we would begin</h2>
      <ol class="o-steps">
        <li v-for="step in together" :key="step">{{ step }}</li>
      </ol>
    </section>
    <QuestionList title="Before you write to us" :questions="questions" />
    <NextStep title="We are looking for the first partners." action="Write to us" :link="contact" />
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
