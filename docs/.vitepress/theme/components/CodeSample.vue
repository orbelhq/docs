<script setup lang="ts">
import type { Sample } from '../samples.data'

// A piece of code from a guide, under the name of its file. It scrolls sideways when a line is too long.
defineProps<{ sample: Sample }>()
</script>

<template>
  <figure>
    <figcaption>{{ sample.file }}</figcaption>
    <div class="vp-code-area" v-html="sample.html" />
  </figure>
</template>

<style scoped>
figure {
  overflow: hidden;
  min-width: 0;
  margin: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: var(--o-radius);
}

figcaption {
  overflow: hidden;
  padding: 10px 20px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  line-height: 1.5;
  text-overflow: ellipsis;
  white-space: nowrap;
}

figure :deep(pre) {
  overflow-x: auto;
  margin: 0;
  padding: 18px 0;
  background: none !important;
  tab-size: 4;
}

figure :deep(code) {
  display: block;
  width: fit-content;
  padding: 0 20px;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  line-height: 24px;
}
</style>
