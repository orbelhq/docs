<script setup lang="ts">
import { withBase } from 'vitepress'
</script>

<template>
  <div class="more">
    <a :href="withBase('/php/0.x/releases')">Upgrade guide</a>
    <a href="https://github.com/orbelhq/php-framework/blob/0.x/CHANGELOG.md" target="_blank" rel="noreferrer">Changelog</a>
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
