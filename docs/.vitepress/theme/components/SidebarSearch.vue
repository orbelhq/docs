<script setup lang="ts">
import { onMounted, ref } from 'vue'

// The search box at the top of a guide's sidebar. It opens the site search, the same as Ctrl K or ⌘ K.
const key = ref('Ctrl K')

onMounted(() => {
  if (/Mac|iPhone|iPad/.test(navigator.platform)) {
    key.value = '⌘ K'
  }
})

function open() {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, metaKey: true }))
}
</script>

<template>
  <button class="search" type="button" @click="open">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
    <span>Search</span>
    <kbd>{{ key }}</kbd>
  </button>
</template>

<style scoped>
.search {
  display: none;
}

@media (min-width: 960px) {
  .search {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    height: 32px;
    margin: 24px 0 48px;
    padding: 0 12px;
    border: 1px solid var(--vp-c-divider);
    background: var(--vp-c-bg);
    color: var(--vp-c-text-2);
    font-size: 14px;
  }

  /* A line parts the search from the sections, as on the bar above. */
  .search::after {
    position: absolute;
    right: 0;
    bottom: -25px;
    left: 0;
    height: 1px;
    background: var(--vp-c-divider);
    content: '';
  }

  .search:hover {
    border-color: var(--vp-c-text-3);
  }

  svg {
    width: 15px;
    height: 15px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
  }

  kbd {
    margin-left: auto;
    color: var(--vp-c-text-3);
    font: 12px var(--vp-font-family-mono);
  }
}
</style>
