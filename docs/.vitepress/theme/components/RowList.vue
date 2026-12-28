<script setup lang="ts">
import { withBase } from 'vitepress'

type Row = { name: string; text: string; state?: string; link?: string }

// One line for each thing: its name, what it is, and where it stands. A row with a link is a link as a whole.
defineProps<{ rows: Row[]; large?: boolean }>()
</script>

<template>
  <ul class="rows" :class="{ large }">
    <li v-for="row in rows" :key="row.name">
      <component :is="row.link ? 'a' : 'div'" :href="row.link ? withBase(row.link) : undefined" class="row">
        <h3>{{ row.name }}</h3>
        <p>{{ row.text }}</p>
        <span v-if="row.state">{{ row.state }}</span>
      </component>
    </li>
  </ul>
</template>

<style scoped>
.rows {
  list-style: none;
}

.row {
  display: grid;
  grid-template-columns: calc(50% - var(--o-gutter) / 2) minmax(0, 1fr) auto;
  gap: 4px var(--o-gutter);
  align-items: baseline;
  padding: 22px 0;
  border-top: 1px solid var(--vp-c-divider);
}

h3 {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.35;
}

li:first-child .row {
  border: 0;
}

.large .row {
  padding: 30px 0;
}

.large h3 {
  font-size: var(--t-5);
  letter-spacing: -0.028em;
  line-height: 1.15;
}

p,
span {
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.55;
}

span {
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
  text-align: right;
}

a.row:hover h3 {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 6px;
}

@media (max-width: 760px) {
  .row {
    grid-template-columns: minmax(0, 1fr);
  }

  span {
    text-align: left;
  }
}
</style>
