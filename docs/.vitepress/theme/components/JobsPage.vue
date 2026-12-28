<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact } from '../contact'
import FactGrid from './FactGrid.vue'
import SiteHero from './SiteHero.vue'

// What each offer will say, so that nobody has to ask.
const offer = [
  { name: 'What the company does', text: 'And what its software is for, in words anyone understands.' },
  { name: 'The first months', text: 'What the person will build, and with whom.' },
  { name: 'The language', text: 'PHP, Go, Rust, Node.js or Kotlin.' },
  { name: 'The place', text: 'An office, a city, or from home.' },
  { name: 'The pay', text: 'An amount or a range, written in the offer.' },
  { name: 'The next step', text: 'Who answers, and what happens after the first message.' },
]

const publish = [
  'You send us the offer, and the project it is about.',
  'We read it. If something is missing, we ask you.',
  'It goes online, and candidates answer you directly.',
  'You tell us when the person is found, and the offer goes away.',
]
</script>

<template>
  <div>
    <SiteHero shape="orbi" :title="['Orbel', 'Jobs']" lead="Jobs at the companies that build with Orbel. In preparation." />
    <section class="o-page o-chapter known">
      <h2 class="o-say">A new job, and you already know your way around.</h2>
      <p class="o-text">Orbel gives every project the same structure. What you learn on one will help you on the next.</p>
    </section>
    <section class="o-page o-chapter sides">
      <div>
        <h2>You are looking for a job</h2>
        <p class="o-text">There are no offers yet. You can already learn Orbel, for free, with the <a :href="withBase('/docs')">documentation</a>.</p>
      </div>
      <div class="o-panel">
        <h2>You are hiring</h2>
        <p class="o-text">When Orbel Jobs opens, you will be able to publish your offer for free. We will read each one before it goes online. <a :href="contact">Tell us if you plan to hire</a></p>
      </div>
    </section>
    <section class="o-page o-chapter">
      <h2>What each offer will tell you</h2>
      <FactGrid :facts="offer" />
    </section>
    <section class="o-page o-chapter o-beside">
      <h2>How a company will publish</h2>
      <ol class="o-steps">
        <li v-for="step in publish" :key="step">{{ step }}</li>
      </ol>
    </section>
    <section class="o-page o-chapter opening">
      <h2 class="o-say">Orbel Jobs is not open yet.</h2>
      <p class="o-text">It will open after Orbel 4.0, once five companies have a position to fill. <a :href="contact">Be one of the first five</a></p>
    </section>
  </div>
</template>

<style scoped>
.known {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 32px var(--o-gutter);
  align-items: end;
}

.sides {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--o-gutter);
}

.sides > div {
  min-height: clamp(240px, 23vw, 330px);
  padding-block: clamp(24px, 4.4vw, 64px);
}

.sides .o-text {
  max-width: 34ch;
  margin-top: 16px;
}

.opening p {
  max-width: 44ch;
  margin-top: 24px;
}

@media (max-width: 760px) {
  .known,
  .sides {
    grid-template-columns: minmax(0, 1fr);
  }

  .sides > div {
    min-height: 0;
  }
}
</style>
