<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import ExchangeFrame from './ExchangeFrame.vue'
import BuiltWith from './BuiltWith.vue'
import FactGrid from './FactGrid.vue'
import LanguageTabs from './LanguageTabs.vue'
import NextStep from './NextStep.vue'
import RuleAtWork from './RuleAtWork.vue'
import SiteHero from './SiteHero.vue'

// The rule of the shop, a few months later.
const exchange = [
  { who: 'The shop', words: 'Add a way to cancel from the app.' },
  { who: 'AI agent', words: 'Done. Customers can cancel for free until the bike leaves.' },
  { who: 'Orbel', words: 'Stopped. Free cancellation ends at 6 pm the day before.', strong: true, sign: 'no' },
  { who: 'AI agent', words: 'Corrected. The app now follows the 6 pm rule.' },
  { who: 'Orbel', words: 'Accepted.', strong: true, sign: 'yes' },
]

const readers = [
  { name: 'You lead a company', text: 'You decide the rules. The code holds them, and a test stops the change that breaks one. Build a first part with the people who make Orbel.', link: '/companies' },
  { name: 'You write the code', text: 'Sign-in, access rights and messages come with it. Your days go to what makes your product different.', link: '/docs' },
  { name: 'You run an agency', text: 'Start each client project from the same base, and hand it over without losing what the client asked for.', link: '/partners' },
]

// What a project has from its first day.
const included = [
  { name: 'Sign-in', text: 'A password, a one-time code, a passkey, Google or Apple.' },
  { name: 'Access', text: 'Closed by default. You decide who opens what.' },
  { name: 'Clear refusals', text: 'Your website receives the reason, and a sentence it can show.' },
  { name: 'Messages', text: 'By email, by SMS or as a notification on the phone.' },
  { name: 'Work at night', text: 'Receipts, reminders and clean-up go on after the answer.' },
  { name: 'Documentation', text: 'Written from your code, so it says what your API really does.' },
]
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
      <ExchangeFrame
        title="Then someone changes the code."
        text="The shop has written its rule once, with two tests. Months later, it asks an AI agent for something small."
        name="A change, by an AI agent"
        :lines="exchange"
        note="Nobody had to remember the rule. The day the shop prefers 8 pm, it changes the rule and its tests, and 8 pm becomes the answer everywhere."
      />
    </section>
    <section id="languages" class="o-page o-chapter">
      <h2 class="o-say">Write it in the language your team knows.</h2>
      <p class="o-text rule">Here is another rule, for a shop that delivers: a shipped order can no longer be cancelled.</p>
      <LanguageTabs />
    </section>
    <section class="o-page o-chapter">
      <h2 class="o-say">Start with the rest already done.</h2>
      <FactGrid :facts="included" />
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

.rule {
  margin-top: 12px;
}
</style>
