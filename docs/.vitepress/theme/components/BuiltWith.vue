<script setup lang="ts">
import { users } from '../users'
</script>

<!-- The names of the companies and products that run on Orbel, under the top of the home page. -->
<template>
  <section class="o-page built">
    <h2>They build with Orbel</h2>
    <ul>
      <li v-for="name in users" :key="name">{{ name }}</li>
    </ul>
  </section>
</template>

<style scoped>
.built {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 4fr);
  align-items: center;
  gap: 16px var(--o-gutter);
  padding-block: 40px;
}

.built::after {
  grid-column: 1 / -1;
  margin-top: 24px;
  border-bottom: 1px solid var(--vp-c-divider);
  content: '';
}

.built h2 {
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  font-weight: 400;
  letter-spacing: 0;
  line-height: 1.5;
}

ul {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px var(--o-gutter);
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

@media (max-width: 760px) {
  .built {
    grid-template-columns: minmax(0, 1fr);
  }

  ul {
    justify-content: start;
  }
}
</style>
