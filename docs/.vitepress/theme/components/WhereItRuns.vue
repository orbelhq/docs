<script setup lang="ts">
import MoreLink from './MoreLink.vue'

const places = [
  {
    name: 'Your server',
    text: 'Choose the host and the country. The code is yours, under the MIT license, and nothing is kept for paying customers.',
    points: ['Any server that runs Docker', 'SQLite, MySQL or PostgreSQL', 'Logs and metrics in open formats'],
    more: { name: 'See the documentation', link: '/docs' },
  },
  {
    name: 'Orbel Cloud, later',
    text: 'We will put your project online and look after what is under it. You will be able to move in, and to move out.',
    points: ['The servers and their updates', 'The database', 'Each change tried before your customers see it'],
    more: { name: 'See what is planned', link: '/cloud' },
  },
]
</script>

<!-- The one black area in the middle of the home page: the two places where a project can live. -->
<template>
  <section class="o-night where">
    <div class="o-page">
      <h2 class="o-say">Run it on your server. Later, on ours.</h2>
      <div class="places">
        <div v-for="place in places" :key="place.name">
          <h3>{{ place.name }}</h3>
          <p class="o-text">{{ place.text }}</p>
          <ul>
            <li v-for="point in place.points" :key="point">{{ point }}</li>
          </ul>
          <MoreLink :link="place.more.link" :name="place.more.name" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.where {
  padding-block: var(--o-space);
}

.places {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 56px var(--o-gutter);
  margin-top: 48px;
}

h3 {
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.o-text {
  max-width: 48ch;
  min-height: 4.5em;
  margin-top: 12px;
}

ul {
  margin: 28px 0 12px;
  padding: 0;
  list-style: none;
}

li {
  padding: 14px 0;
  border-top: 1px solid var(--vp-c-divider);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

li:last-child {
  border-bottom: 1px solid var(--vp-c-divider);
}

@media (max-width: 860px) {
  .places {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 32px;
  }

  .o-text {
    min-height: 0;
  }
}
</style>
