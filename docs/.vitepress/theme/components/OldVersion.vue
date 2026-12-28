<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, withBase } from 'vitepress'
import { firstPage, guides, isGuidePage, latest, pageIn, type GuideLanguage } from '../guides'

// On a page of an older version of a guide, a note that points to the same subject in the newest version.
const route = useRoute()
const parts = computed(() => route.path.split('/').filter(Boolean))
const language = computed(() => (isGuidePage(route.path.slice(1)) ? (parts.value[0] as GuideLanguage) : null))
const newest = computed(() => (language.value ? latest(language.value) : ''))
const old = computed(() => language.value !== null && parts.value[1] !== newest.value)
const page = computed(() => pageIn(`${parts.value[0]}/${newest.value}`, (parts.value[2] ?? firstPage).replace(/\.html$/, '')))
</script>

<template>
  <div v-if="old && language" class="vp-doc old-version">
    <div class="custom-block warning">
    <p>
      <strong>Older version.</strong> You are reading the documentation of Orbel {{ guides[language].name }}
      {{ parts[1] }}. Consider upgrading your project to
      <a :href="withBase(`/${language}/${newest}/${page}`)">{{ newest }}</a>.
    </p>
    </div>
  </div>
</template>

<style scoped>
.old-version .custom-block {
  margin: 0 0 40px;
}
</style>
