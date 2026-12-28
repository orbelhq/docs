<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact } from '../contact'
import { levels, sponsorLink, sponsors } from '../sponsors'
import SiteHero from './SiteHero.vue'
</script>

<template>
  <div>
    <SiteHero shape="dome" :title="['Orbel is free.', 'The work takes time.']" lead="Your support gives the people who make it more time to work on it.">
      <a class="o-btn" :href="sponsorLink">Become a sponsor</a>
    </SiteHero>
    <section class="o-page o-chapter o-title">
      <h2 class="o-say">The framework stays the same for everyone.</h2>
      <p class="o-text">It is open source, under the MIT license, and nothing is kept for those who pay. A sponsor gives us time: to write the framework, its documentation and its corrections.</p>
    </section>
    <section id="levels" class="o-page o-chapter">
      <h2 class="o-say">Choose a monthly amount.</h2>
      <ul class="levels">
        <li v-for="level in levels" :key="level.name">
          <p class="amount">{{ level.amount }}</p>
          <h3>{{ level.name }}</h3>
          <p class="o-text">{{ level.text }}</p>
        </li>
      </ul>
      <a class="o-btn" :href="sponsorLink">Sponsor on GitHub</a>
    </section>
    <section v-if="sponsors.length" class="o-page o-chapter names">
      <h2 class="o-say">Our sponsors.</h2>
      <ul>
        <li v-for="sponsor in sponsors" :key="sponsor.name">
          <a v-if="sponsor.link" :href="sponsor.link">{{ sponsor.name }}</a><template v-else>{{ sponsor.name }}</template>
        </li>
      </ul>
    </section>
    <section class="o-page o-chapter o-title">
      <h2 class="o-say">You can also help without money.</h2>
      <div class="help o-text">
        <p>Read <a :href="withBase('/docs')">the documentation</a>, and <a :href="contact">tell us what was hard to understand</a>.</p>
        <p>Correct a page: each one leads to its source on <a href="https://github.com/orbelhq/docs">GitHub</a>.</p>
        <p>Show Orbel to someone who could need it.</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.levels {
  margin-top: 28px;
}

.levels li {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: baseline;
  gap: 4px var(--o-gutter);
  padding: 20px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.levels li:first-child {
  border: 0;
}

h3 {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.amount {
  font-size: var(--t-6);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.levels + .o-btn {
  margin-top: 28px;
}

.names ul {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 48px;
  margin-top: 28px;
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.help {
  max-width: 62ch;
}

.help p + p {
  margin-top: 12px;
}

.levels .o-text {
  grid-column: 3 / -1;
}

@media (max-width: 600px) {
  .levels li {
    grid-template-columns: 96px minmax(0, 1fr);
  }

  .levels .o-text {
    grid-column: 2;
  }
}
</style>
