<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import ExchangeFrame from './ExchangeFrame.vue'
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
import SiteHero from './SiteHero.vue'

// What each offer will say, so that nobody has to ask.
const offer = [
  { who: 'The company', words: 'What it does, and what its software is for, in words anyone understands.' },
  { who: 'First months', words: 'What the person will build, and with whom.' },
  { who: 'Language', words: 'PHP, Go, Rust, Node.js or Kotlin.' },
  { who: 'Place', words: 'An office, a city, or from home.' },
  { who: 'Pay', words: 'An amount or a range, written in the offer.', strong: true },
  { who: 'Next step', words: 'Who answers, and what happens after the first message.' },
]

const sides = [
  { name: 'You are looking for a job', text: 'There are no offers yet. You can already learn Orbel, for free, with the documentation.', link: '/docs' },
  { name: 'You are hiring', text: 'When Orbel Jobs opens, you will be able to publish your offer for free. We will read each one before it goes online.' },
]
</script>

<template>
  <div>
    <SiteHero shape="orbi" :title="['Change jobs.', 'Keep your bearings.']" lead="Orbel Jobs will list positions at the companies that build with Orbel. It opens with the first five.">
      <a class="o-btn" href="#write">You plan to hire</a>
      <a class="o-btn line" :href="withBase('/docs')">Learn Orbel</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <ExchangeFrame
        title="Know what you apply for."
        text="Each offer will answer the same six questions, so that you do not have to ask."
        name="What each offer will tell you"
        :lines="offer"
      />
    </section>
    <section class="o-page o-chapter">
      <h2 class="o-say">New company, same places to look.</h2>
      <p class="o-text same">Orbel gives every project the same structure. What you learn on one will help you on the next.</p>
      <FactGrid :facts="sides" wide />
    </section>
    <NextStep id="write" title="Be one of the first five companies." text="Tell us which position you want to fill, and in which language." action="Write to us" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
.same {
  margin-top: 12px;
}
</style>
