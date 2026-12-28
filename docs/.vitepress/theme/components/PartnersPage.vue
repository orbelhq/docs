<script setup lang="ts">
import { contact } from '../contact'
import FactGrid from './FactGrid.vue'
import SiteHero from './SiteHero.vue'

const partners = [
  { name: 'Agencies', text: 'You deliver projects to many clients, and you want the next one to start further than the last.' },
  { name: 'Independent developers', text: 'You work alone or with two or three others. Sign-in, access rights and messages are already there.' },
  { name: 'Integrators', text: 'You connect the tools of a large company, and each connection has to hold for years.' },
  { name: 'Trainers and schools', text: 'You teach people to build services that will really be used.' },
]

const together = [
  'You tell us what you build, and for whom.',
  'We look at a real project of yours together, and see where Orbel helps and where it does not.',
  'Your team builds a first part, with us beside it.',
  'You deliver it under your name. The client is yours.',
]
</script>

<!-- No partner is announced, and no condition is decided: the page only says who we look for, and why. -->
<template>
  <div>
    <SiteHero shape="whole" :title="['Orbel', 'Partners']" lead="For the agencies and the studios that build APIs for their clients. In preparation.">
      <a class="o-btn" :href="contact">Write to us</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <h2 class="o-say">Start each client project from the same base.</h2>
    </section>
    <section class="o-page o-chapter gains">
      <p>Someone leaves for another project. The person who takes over finds the rules of your client in the project, not in someone's memory.</p>
      <p>The client changes a rule in the middle of the project. You change it once, and the website and the app follow.</p>
      <p>The client asks what you delivered. You hand over a project that belongs to them, with no licence to pay.</p>
      <p>A change breaks a rule your client gave you. If your team has written that rule in Orbel, the change is stopped before it goes online.</p>
    </section>
    <section class="o-page o-chapter">
      <h2>Who we would like to work with</h2>
      <FactGrid :facts="partners" wide />
    </section>
    <section class="o-page o-chapter">
      <div class="o-panel share">
        <h2>What each side will bring</h2>
        <div>
          <h3>You bring</h3>
          <p>Your experience with clients, and what you see on their projects. It will help us choose what to improve.</p>
        </div>
        <div>
          <h3>We bring</h3>
          <p>Help for your team on its first project, and direct contact with the people who make Orbel.</p>
        </div>
      </div>
    </section>
    <section class="o-page o-chapter o-beside">
      <h2>How we would begin</h2>
      <ol class="o-steps">
        <li v-for="step in together" :key="step">{{ step }}</li>
      </ol>
    </section>
    <section class="o-page o-chapter last">
      <h2>We are looking for the first partners</h2>
      <p class="o-text">None is announced yet, and Orbel 4.0 is not out. We would begin with a project that can wait for it. The terms are not set: we will agree on them with you before anything begins.</p>
      <a class="o-btn" :href="contact">Write to us</a>
    </section>
  </div>
</template>

<style scoped>
.o-say {
  max-width: 18ch;
}

.gains {
  display: grid;
  justify-items: end;
  gap: clamp(32px, 4vw, 56px);
}

.gains p {
  width: min(100%, 760px);
  font-size: clamp(22px, 2.5vw, 34px);
  letter-spacing: -0.03em;
  line-height: 1.25;
  text-wrap: pretty;
}

.share {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(48px, 7vw, 104px) var(--o-gutter);
}

.share h2 {
  grid-column: 1 / -1;
}

h3 {
  margin-bottom: 12px;
  font-size: clamp(22px, 2.1vw, 28px);
  font-weight: 500;
  letter-spacing: -0.03em;
}

.share p {
  max-width: 34ch;
  font-size: clamp(18px, 1.6vw, 21px);
  line-height: 1.5;
}

.last p {
  max-width: 48ch;
  margin: 16px 0 28px;
}

@media (max-width: 760px) {
  .share {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
