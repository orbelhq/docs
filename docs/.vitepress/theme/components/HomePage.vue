<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact } from '../contact'
import { offers } from '../offers'
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
import RowList from './RowList.vue'
import RuleAtWork from './RuleAtWork.vue'
import SiteHero from './SiteHero.vue'

const people = [
  { name: 'You lead a company', text: 'The software does what you decided. It changes only when you say so.' },
  { name: 'You write the code', text: 'Sign-in, access rights and messages are already there. You work on what makes your product different.' },
  { name: 'You work with AI agents', text: 'They write fast. Orbel checks each change against the rules you have written, and stops the ones that break them. You still decide what goes online.' },
]

// The status page says where the framework stands: here, its row is an invitation.
const rows = offers.slice(0, 4).map(({ name, text, state, link }) => ({ name, text, link, state: name === 'Framework' ? undefined : state }))
</script>

<template>
  <div>
    <SiteHero shape="quarter" :title="['Easy to build.', 'Hard to break.']" lead="The open source framework for production APIs, in PHP, Go, Rust, Node.js and Kotlin.">
      <a class="o-btn" :href="withBase('/framework')">Discover the framework</a>
      <a class="o-btn line" href="https://github.com/orbelhq">GitHub</a>
    </SiteHero>
    <RuleAtWork />
    <section class="o-page o-chapter build">
      <h2 class="o-say">Your website, your app and your partners need one place <span>that holds your data and applies your rules.</span></h2>
      <p class="o-text">That place is an API. Orbel is made to build it, for a booking service, an online shop or a tool for your teams. <a :href="withBase('/framework')">See what you get</a></p>
    </section>
    <section class="o-page o-chapter">
      <h2>One project, several people around it</h2>
      <FactGrid :facts="people" />
    </section>
    <section class="o-page o-chapter">
      <h2>What is open, and what is coming</h2>
      <RowList class="offers" :rows="rows" large />
      <p class="o-text all"><a :href="withBase('/status')">See everything we are preparing</a></p>
    </section>
    <NextStep title="Your software keeps losing a rule? Tell us which one." action="Write to us" :link="contact" />
  </div>
</template>

<style scoped>
.build span {
  color: var(--vp-c-text-2);
}

.build .o-text {
  max-width: 58ch;
  margin-top: 12px;
}

.all,
.offers {
  margin-top: 24px;
}
</style>
