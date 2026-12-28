<script setup lang="ts">
import { withBase } from 'vitepress'

type Row = { name: string; text: string; state?: string; link?: string }

// One line for each thing: its name, what it is, and where it stands. A row with a link is a link as a whole.
// `heading` follows the titles around it: `h2` where no title stands above the list.
withDefaults(defineProps<{ rows: Row[]; large?: boolean; heading?: 'h2' | 'h3' }>(), { heading: 'h3' })
</script>

<template>
  <ul class="rows" :class="{ large }">
    <li v-for="row in rows" :key="row.name">
      <component :is="row.link ? 'a' : 'div'" :href="row.link ? withBase(row.link) : undefined" class="row">
        <component :is="heading" class="name">{{ row.name }}</component>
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

.large .name {
  font-size: var(--t-4);
  letter-spacing: -0.028em;
  line-height: 1.3;
}

p,
span {
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

span {
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
  text-align: right;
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

  span {
    text-align: left;
  }
}
</style>
