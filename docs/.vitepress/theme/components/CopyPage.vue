<script setup lang="ts">
import { ref } from 'vue'
import { useData } from 'vitepress'
import { isGuidePage } from '../guides'

// Copies the Markdown source of the page, read from the repository, for an AI agent or a chat.
const { page } = useData()
const label = ref('Copy as Markdown')

async function copy() {
  const url = `https://raw.githubusercontent.com/orbelhq/docs/main/docs/${page.value.filePath}`

  try {
    const response = await fetch(url)
    await navigator.clipboard.writeText(await response.text())
    label.value = 'Copied'
  } catch {
    label.value = 'Copy failed'
  }

  setTimeout(() => (label.value = 'Copy as Markdown'), 2000)
}
</script>

<template>
  <button v-if="isGuidePage(page.filePath)" class="copy" @click="copy">
    <svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
    {{ label }}
  </button>
</template>

<style scoped>
.copy {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  margin-bottom: 20px;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
}

.copy:hover {
  color: var(--vp-c-text-1);
}

svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
