<script setup lang="ts">
import { withBase } from 'vitepress'

// Short facts side by side, as plain text: a name, and what it changes for the reader. A fact can lead to its page.
defineProps<{ facts: { name: string; text: string; link?: string }[]; wide?: boolean }>()
</script>

<template>
  <dl class="facts" :class="{ wide }">
    <div v-for="fact in facts" :key="fact.name">
      <dt><a v-if="fact.link" :href="withBase(fact.link)">{{ fact.name }}</a><template v-else>{{ fact.name }}</template></dt>
      <dd>{{ fact.text }}</dd>
    </div>
  </dl>
</template>

<style scoped>
.facts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(28px, 3vw, 40px) var(--o-gutter);
  margin: clamp(28px, 3vw, 40px) 0 0;
}

dt {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

dd {
  max-width: 36ch;
  margin: 8px 0 0;
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
  text-wrap: pretty;
}

dt a {
  text-decoration: underline;
  text-decoration-color: var(--vp-c-divider);
  text-decoration-thickness: 1px;
  text-underline-offset: 6px;
  transition: text-decoration-color 0.16s ease-out;
}

dt a:hover {
  text-decoration-color: currentColor;
}

.wide {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.wide dd {
  max-width: 44ch;
}

@media (max-width: 960px) {
  .facts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .facts {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
