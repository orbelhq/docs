<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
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
</script>

<template>
  <div>
    <SiteHero shape="orbi" :title="['Change jobs.', 'Keep your bearings.']" lead="Orbel Jobs will list positions at the companies that build with Orbel. It opens with the first five.">
      <a class="o-btn" href="#write">You plan to hire</a>
      <a class="o-btn line" :href="withBase('/docs')">Learn Orbel</a>
    </SiteHero>
    <section class="o-page o-chapter known">
      <h2 class="o-say">New company, same places to look.</h2>
      <p class="o-text">Orbel gives every project the same structure. What you learn on one will help you on the next.</p>
    </section>
    <section class="o-page o-chapter sides">
      <div>
        <h2>You are looking for a job</h2>
        <p class="o-text">There are no offers yet. You can already learn Orbel, for free, with the <a :href="withBase('/docs')">documentation</a>.</p>
      </div>
      <div class="o-panel">
        <h2>You are hiring</h2>
        <p class="o-text">When Orbel Jobs opens, you will be able to publish your offer for free. We will read each one before it goes online.</p>
      </div>
    </section>
    <section class="o-page o-chapter">
      <h2>What each offer will tell you</h2>
      <FactGrid :facts="offer" />
    </section>
    <NextStep id="write" title="Be one of the first five companies." text="Tell us which position you want to fill, and in which language." action="Write to us" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
.known {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 32px var(--o-gutter);
  align-items: baseline;
}

.sides {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--o-gutter);
}

.sides > div {
  min-height: clamp(200px, 17vw, 240px);
  padding-block: clamp(24px, 3.4vw, 48px);
}

.sides .o-text {
  max-width: 34ch;
  margin-top: 8px;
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
