<script setup lang="ts">
import { withBase } from 'vitepress'
</script>

<template>
  <div class="announce">
    <span>Orbel for Go 1.0 is out<span class="long">: stable, supported until the end of 2028</span>.</span>
    <a :href="withBase('/blog/orbel-go-1-0')">Read the release notes</a>
  </div>
</template>

<style scoped>
.announce {
  position: fixed;
  inset: 0 0 auto;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: var(--vp-layout-top-height);
  padding: 0 16px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--o-deep);
  color: var(--o-cream);
  font-size: 13.5px;
  text-align: center;
}

@media (max-width: 600px) {
  .long {
    display: none;
  }
}

a {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
