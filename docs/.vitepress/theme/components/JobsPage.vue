<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import FactGrid from './FactGrid.vue'
import SiteHero from './SiteHero.vue'

// What each offer will say, so that nobody has to ask.
const offer = [
  { name: 'The company', text: 'What it does, and what its software is for, in words anyone understands.' },
  { name: 'The first months', text: 'What the person will build, and with whom.' },
  { name: 'The language', text: 'PHP, Go, Rust, Node.js or Kotlin.' },
  { name: 'The place', text: 'An office, a city, or from home.' },
  { name: 'The pay', text: 'An amount or a range, written in the offer.' },
  { name: 'The next step', text: 'Who answers, and what happens after the first message.' },
]
</script>

<!-- No offer yet. When one arrives, the list of offers comes first on this page. -->
<template>
  <div>
    <SiteHero shape="quarter" :title="['Work with Orbel.', 'Offers will be here.']" lead="Jobs at the companies that build with Orbel. Yours can be the first offer.">
      <a class="o-btn" :href="contact">Publish an offer</a>
    </SiteHero>
    <section class="o-page o-chapter sides">
      <div>
        <h2 class="o-say">You are looking for a job?</h2>
        <p class="o-text">There is no offer to read today. While you wait, you can learn Orbel for free, in the language you know.</p>
        <a class="o-btn line" :href="withBase('/docs')">Read the documentation</a>
      </div>
      <div>
        <h2 class="o-say">You are hiring?</h2>
        <p class="o-text">Tell us the position, the language and the place. Publishing will be free, and we will read each offer before it goes online.</p>
        <a class="o-btn" :href="contact">Publish an offer</a>
        <p class="o-note">{{ contactNote }}</p>
      </div>
    </section>
    <section class="o-page o-chapter">
      <h2 class="o-say">What every offer will say.</h2>
      <FactGrid :facts="offer" />
    </section>
  </div>
</template>

<style scoped>
.sides {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 56px var(--o-gutter);
}

.sides .o-text {
  max-width: 46ch;
  margin-top: 16px;
}

.sides .o-btn {
  margin-top: 24px;
}

.o-note {
  margin-top: 12px;
}

@media (max-width: 760px) {
  .sides {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
