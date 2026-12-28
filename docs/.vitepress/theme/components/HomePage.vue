<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import { languagePages } from '../languages'
import AgentExchange from './AgentExchange.vue'
import BuiltWith from './BuiltWith.vue'
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
import RowList from './RowList.vue'
import RuleAtWork from './RuleAtWork.vue'
import SiteHero from './SiteHero.vue'

// The rule of the shop, a few months later.
const exchange = [
  { who: 'The shop', words: 'Add a way to cancel from the app.' },
  { who: 'AI agent', words: 'Done. Customers can cancel for free until the bike leaves.' },
  { who: 'Orbel', words: 'Stopped. Free cancellation ends at 6 pm the day before.' },
  { who: 'AI agent', words: 'Corrected. The app now follows the 6 pm rule.' },
  { who: 'Orbel', words: 'Accepted.' },
]

const readers = [
  { name: 'You lead a company', text: 'You decide the rules, and you can ask to see them, each with its tests. Build a first part with the people who make Orbel.', link: '/companies' },
  { name: 'You write the code', text: 'Sign-in, access rights and messages come with it. Your days go to what makes your product different.', link: '/docs' },
  { name: 'You run an agency', text: 'Start each client project from the same base, and hand it over without losing what the client asked for.', link: '/partners' },
]

const languages = languagePages.map(({ name, line, link }) => ({ name, text: line, link }))
</script>

<template>
  <div>
    <SiteHero shape="quarter" :title="['Easy to build.', 'Hard to break.']" lead="The open source framework for APIs that keep the rules of your business. In PHP, Go, Rust, Node.js and Kotlin.">
      <a class="o-btn" href="#languages">Choose your language</a>
      <a class="o-btn line" href="https://github.com/orbelhq">GitHub</a>
    </SiteHero>
    <BuiltWith />
    <RuleAtWork />
    <section class="o-page o-chapter">
      <AgentExchange
        title="Then someone changes the code."
        text="The shop has written its rule once, with two tests. Months later, it asks an AI agent for something small."
        :lines="exchange"
        note="Nobody had to remember the rule. The day the shop prefers 8 pm, it changes the rule and its tests, and 8 pm becomes the answer everywhere."
      />
    </section>
    <section id="languages" class="o-page o-chapter">
      <h2>In the language your team knows</h2>
      <RowList class="offers" :rows="languages" large />
    </section>
    <section class="o-page o-chapter">
      <h2>Where do you start?</h2>
      <FactGrid :facts="readers" />
      <p class="o-text all">Orbel Cloud and Orbel Training will follow. <a :href="withBase('/status')">See what is open today</a></p>
    </section>
    <NextStep title="Which rule does your software keep losing?" text="Tell us in two or three sentences. We answer with the questions your software should be able to answer." action="Tell us the rule" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
.all {
  margin-top: 40px;
}

.offers {
  margin-top: 24px;
}
</style>
