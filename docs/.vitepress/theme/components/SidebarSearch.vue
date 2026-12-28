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
    height: 40px;
    margin: 24px 0 28px;
    padding: 0 12px;
    border: 0;
    border-radius: var(--o-radius-small);
    background: var(--vp-c-bg-soft);
    color: var(--vp-c-text-2);
    font-size: var(--t-1);
  }

  .search:hover {
    color: var(--vp-c-text-1);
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
    color: var(--vp-c-text-2);
    font: 13px var(--vp-font-family-mono);
  }
}
</style>
