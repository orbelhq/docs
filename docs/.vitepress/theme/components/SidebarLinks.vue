<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, withBase } from 'vitepress'

// The upgrade guide and changelog of the language of the page.
const route = useRoute()
const language = computed(() => (route.path.startsWith('/go/') ? 'go' : 'php'))
const repository = computed(() => `${language.value}-framework`)
</script>

<template>
  <div class="more">
    <a :href="withBase(`/${language}/1.x/releases`)">Upgrade guide</a>
    <a :href="`https://github.com/orbelhq/${repository}/blob/1.x/CHANGELOG.md`" target="_blank" rel="noreferrer">Changelog</a>
    <a :href="withBase('/llms.txt')" target="_blank">llms.txt</a>
  </div>
</template>

<style scoped>
.more {
  display: grid;
  gap: 2px;
  margin-top: 16px;
  padding: 16px 0 24px;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 14px;
  font-weight: 500;
}

.more a {
  padding: 5px 0;
  color: var(--vp-c-text-1);
}

.more a:hover {
  color: var(--vp-c-brand-1);
}
</style>
