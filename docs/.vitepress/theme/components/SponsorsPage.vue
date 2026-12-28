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
    <section id="levels" class="o-page o-chapter">
      <h2 class="o-say">Choose an amount by month.</h2>
      <ul class="levels">
        <li v-for="level in levels" :key="level.name">
          <p class="amount">{{ level.amount }}</p>
          <h3>{{ level.name }}</h3>
          <p class="o-text">{{ level.text }}</p>
        </li>
      </ul>
      <p class="o-text same">The framework stays the same for everyone, sponsor or not.</p>
    </section>
    <section class="o-page o-chapter names">
      <h2>Our sponsors</h2>
      <ul v-if="sponsors.length">
        <li v-for="sponsor in sponsors" :key="sponsor.name">
          <a v-if="sponsor.link" :href="sponsor.link">{{ sponsor.name }}</a><template v-else>{{ sponsor.name }}</template>
        </li>
      </ul>
      <template v-else>
        <p class="first">The first name will go here.</p>
        <a class="o-btn" :href="sponsorLink">Sponsor on GitHub</a>
      </template>
    </section>
    <section class="o-page o-chapter o-beside">
      <h2>You can also help without money</h2>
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
  grid-template-columns: 2fr 3fr 7fr;
  align-items: baseline;
  gap: 4px var(--o-gutter);
  padding: 20px 0;
  border-bottom: 1px solid var(--vp-c-divider);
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

.same {
  margin-top: 20px;
}

.names {
  text-align: center;
}

.first {
  margin: 48px 0 28px;
  color: var(--vp-c-text-2);
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.names ul {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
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

@media (max-width: 600px) {
  .levels li {
    grid-template-columns: 96px minmax(0, 1fr);
  }

  .levels .o-text {
    grid-column: 2;
  }
}
</style>
