<script setup lang="ts">
import { onMounted } from 'vue'
import { withBase } from 'vitepress'
import { lastLanguage } from '../guides'

// /docs opens the guide of the language the reader used last, PHP on a first visit.
onMounted(() => {
  location.replace(withBase(`/${lastLanguage()}/1.x/installation`))
})
</script>

<template>
  <div class="o-frame">
    <section class="o-sec entry">
      <h1>Documentation</h1>
      <p class="o-lead">Choose the guide of your language.</p>
      <div class="guides">
        <a :href="withBase('/php/1.x/installation')">PHP</a>
        <a :href="withBase('/go/1.x/installation')">Go</a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.entry h1 {
  font-size: clamp(36px, 4vw, 52px);
}

.guides {
  display: flex;
  gap: 12px;
  margin-top: 28px;
}

.guides a {
  padding: 10px 18px;
  border-radius: 8px;
  box-shadow: inset 0 0 0 1px var(--vp-c-divider);
  color: var(--vp-c-text-1);
  font-weight: 500;
}

.guides a:hover {
  color: var(--vp-c-brand-1);
}
</style>
