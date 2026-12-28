<script setup lang="ts">
import { withBase } from 'vitepress'

// The end of a page: one sentence, and the one thing to do next.
defineProps<{ title: string; action: string; link: string }>()
</script>

<template>
  <section class="o-page o-chapter end">
    <h2 class="o-say">{{ title }}</h2>
    <a class="o-btn" :href="withBase(link)">{{ action }}</a>
  </section>
</template>

<style scoped>
h2 {
  max-width: 17ch;
  margin-bottom: 32px;
}
</style>
