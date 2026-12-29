<script setup lang="ts">
import { withBase } from 'vitepress'

type Row = { name: string; text: string; link?: string }

// One line for each thing: its name, and what it is. A row with a link is a link as a whole.
defineProps<{ rows: Row[]; large?: boolean }>()
</script>

<template>
  <ul class="rows" :class="{ large }">
    <li v-for="row in rows" :key="row.name">
      <component :is="row.link ? 'a' : 'div'" :href="row.link ? withBase(row.link) : undefined" class="row">
        <h3 class="name">{{ row.name }}</h3>
        <p>{{ row.text }}</p>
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
  grid-template-columns: calc(50% - var(--o-gutter) / 2) minmax(0, 1fr);
  gap: 4px var(--o-gutter);
  align-items: baseline;
  padding: 16px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.row .name {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

li:first-child .row {
  border: 0;
}

.large .row {
  padding: 20px 0;
}

/* Beside its title, the list starts on the same line. */
.o-beside li:first-child .row {
  padding-top: 4px;
}

.large .name {
  font-size: var(--t-4);
  letter-spacing: -0.028em;
  line-height: 1.3;
}

p {
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

a.row:hover .name {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 6px;
}

@media (max-width: 760px) {
  .row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
