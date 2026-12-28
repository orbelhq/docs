<script setup lang="ts">
// Short facts side by side, as plain text: a name, and what it changes for the reader.
defineProps<{ facts: { name: string; text: string }[]; wide?: boolean }>()
</script>

<template>
  <dl class="facts" :class="{ wide }">
    <div v-for="fact in facts" :key="fact.name">
      <dt>{{ fact.name }}</dt>
      <dd>{{ fact.text }}</dd>
    </div>
  </dl>
</template>

<style scoped>
.facts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(32px, 4vw, 56px) var(--o-gutter);
  margin: clamp(32px, 4vw, 56px) 0 0;
}

dt {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.35;
}

dd {
  max-width: 36ch;
  margin: 8px 0 0;
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.55;
  text-wrap: pretty;
}

.wide {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.wide dt {
  font-size: var(--t-4);
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.wide dd {
  max-width: 44ch;
  margin-top: 12px;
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
