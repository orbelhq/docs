<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vitepress'
import { isPreviewPage, previewNote } from '../guides'

// On the page that tells how to install, while its version is not released.
const route = useRoute()
const shown = computed(() => isPreviewPage(route.path.slice(1)))
</script>

<template>
  <p v-if="shown" class="preview"><strong>{{ previewNote.title }}</strong> {{ previewNote.text }}</p>
</template>

<style scoped>
.preview {
  margin-bottom: 32px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  line-height: 1.5;
}

strong {
  color: var(--vp-c-text-1);
  font-weight: 500;
}
</style>
