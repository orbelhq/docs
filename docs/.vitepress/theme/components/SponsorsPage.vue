<script setup lang="ts">
import { contact, contactNote } from '../contact'
import { levels, sponsorLink, sponsors } from '../sponsors'
import NextStep from './NextStep.vue'
import QuestionList from './QuestionList.vue'
import SiteHero from './SiteHero.vue'

const questions = [
  { ask: 'Does a sponsor get more than the others?', answer: 'Not in the code. Orbel is under the MIT license, and nothing is reserved for sponsors. A sponsor gets our thanks, a name or a logo on this page.' },
  { ask: 'Is it the same as a partner?', answer: 'No. A partner builds with Orbel for its clients. A sponsor supports the framework, whether it uses it or not.' },
  { ask: 'I cannot give money. How can I help?', answer: 'Try Orbel and tell us what was hard to understand. Correct a page of the documentation. Show it to someone who could need it.' },
]
</script>

<template>
  <div>
    <SiteHero shape="dome" :title="['Free to use.', 'Yours to support.']" lead="Orbel is open source, for everyone. Sponsors give the people who make it more time to work on it.">
      <a v-if="sponsorLink" class="o-btn" :href="sponsorLink">Become a sponsor</a>
      <a v-else class="o-btn" href="#levels">See the four levels</a>
    </SiteHero>
    <section id="levels" class="o-page o-chapter">
      <h2 class="o-say">Four levels, by month</h2>
      <p v-if="!sponsorLink" class="o-text soon">They will open on GitHub Sponsors.</p>
      <ul class="levels">
        <li v-for="level in levels" :key="level.name">
          <h3>{{ level.name }}</h3>
          <p class="amount">{{ level.amount }}</p>
          <p class="o-text">{{ level.text }}</p>
        </li>
      </ul>
    </section>
    <section class="o-page o-chapter">
      <div class="o-panel">
        <h2 class="o-say">Our sponsors</h2>
        <ul v-if="sponsors.length" class="names">
          <li v-for="sponsor in sponsors" :key="sponsor.name">
            <a v-if="sponsor.link" :href="sponsor.link">{{ sponsor.name }}</a><template v-else>{{ sponsor.name }}</template>
          </li>
        </ul>
        <p v-else class="o-text soon">This place is for the first ones.</p>
      </div>
    </section>
    <QuestionList title="Before you support us" :questions="questions" />
    <NextStep v-if="sponsorLink" title="Help Orbel move forward." action="Become a sponsor" :link="sponsorLink" />
    <NextStep v-else title="Would you like to be the first?" text="Tell us now, and we will write to you when the levels open." action="Write to us" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
.soon {
  margin-top: 12px;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.levels {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 40px var(--o-gutter);
  margin-top: clamp(28px, 3vw, 40px);
}

.levels li {
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-divider);
}

h3 {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.amount {
  margin: 20px 0 8px;
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.names {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 48px;
  margin-top: 24px;
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

@media (max-width: 960px) {
  .levels {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .levels {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
