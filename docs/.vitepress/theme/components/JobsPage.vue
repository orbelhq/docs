<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import SiteHero from './SiteHero.vue'

// What each offer will say, so that nobody has to ask.
const offer = [
  { name: 'The company.', text: 'What it does, and what its software is for, in words anyone understands.' },
  { name: 'First months.', text: 'What the person will build, and with whom.' },
  { name: 'Language.', text: 'PHP, Go, Rust, Node.js or Kotlin.' },
  { name: 'Place.', text: 'An office, a city, or from home.' },
  { name: 'Pay.', text: 'An amount or a range, written in the offer.', pay: true },
  { name: 'Next step.', text: 'Who answers, and what happens after the first message.' },
]
</script>

<template>
  <div>
    <SiteHero shape="quarter" :title="['Work with Orbel.', 'Offers come soon.']" lead="Jobs at the companies that build with Orbel. The page opens with the first five.">
      <a class="o-btn" href="#write">Publish an offer</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <h2 class="o-say">Pay, place and language, written in every offer.</h2>
      <div class="offer">
        <p v-for="line in offer" :key="line.name"><strong :class="{ pay: line.pay }">{{ line.name }}</strong> {{ line.text }}</p>
      </div>
    </section>
    <section id="write" class="o-page o-chapter sides">
      <div>
        <h2>You are hiring</h2>
        <p class="o-text">Publishing will be free, and we will read each offer before it goes online. Tell us the position, the language and the place.</p>
        <a class="o-btn" :href="contact">Offer a position</a>
        <p class="o-note">{{ contactNote }}</p>
      </div>
      <div>
        <h2>You are looking</h2>
        <p class="o-text">There is no offer to read today. While you wait, <a :href="withBase('/#languages')">choose your language</a> and learn Orbel for free.</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* A column of small advertisements, as in a newspaper. */
.offer {
  margin-top: 40px;
  padding-top: 28px;
  border-top: 3px double var(--vp-c-text-1);
  display: grid;
  grid-auto-flow: column;
  grid-template-rows: auto auto;
  grid-auto-columns: minmax(0, 1fr);
  column-gap: 28px;
}

.offer p {
  padding: 0 28px 24px 0;
  border-right: 1px solid var(--vp-c-divider);
  font-size: var(--t-3);
  letter-spacing: -0.012em;
  line-height: 1.5;
}

.offer p:nth-child(n + 5) {
  padding-right: 0;
  border: 0;
}

strong {
  font-weight: 500;
}

.pay {
  border-bottom: 2px solid var(--o-leaf);
}

.sides {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 48px var(--o-gutter);
}

.sides .o-text {
  max-width: 46ch;
  margin-top: 12px;
}

.sides .o-btn {
  margin-top: 24px;
}

.o-note {
  margin-top: 12px;
}

@media (max-width: 760px) {
  .offer {
    display: block;
  }

  .offer p {
    padding-right: 0;
    border: 0;
  }

  .sides {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
