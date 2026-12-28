<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vitepress'
import { isGuidePage, preview } from '../guides'

// On each page of a guide that is written before its version is released.
const route = useRoute()
const shown = computed(() => isGuidePage(route.path.slice(1)) && route.path.split('/')[2] === preview)
</script>

<template>
  <p v-if="shown" class="preview"><strong>Preview of Orbel 4.0.</strong> You cannot install it yet, and details can still change.</p>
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
