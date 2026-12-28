<script setup lang="ts">
import { withBase } from 'vitepress'

// A link to the page that says more, after a short text.
defineProps<{ link: string; name: string }>()
</script>

<template>
  <a class="more" :href="withBase(link)">
    {{ name }}
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.75" /></svg>
  </a>
</template>

<style scoped>
.more {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 44px;
  font-size: var(--t-1);
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.5;
}

.more svg {
  color: var(--vp-c-text-2);
  transition: transform 0.16s ease-out;
}

.more:hover {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 5px;
}

.more:hover svg {
  transform: translateX(3px);
}
</style>
