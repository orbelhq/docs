<script setup lang="ts">
import { withBase } from 'vitepress'

// The end of a page: one sentence, and the one thing to do next. `text` says what happens after it.
defineProps<{ title: string; action: string; link: string; text?: string; note?: string }>()
</script>

<template>
  <section class="o-page o-chapter end">
    <h2 class="o-say">{{ title }}</h2>
    <p v-if="text" class="o-text">{{ text }}</p>
    <a class="o-btn" :href="withBase(link)">{{ action }}</a>
    <p v-if="note" class="o-note">{{ note }}</p>
  </section>
</template>

<style scoped>
h2 {
  max-width: 28ch;
}

.o-text {
  max-width: 52ch;
  margin-top: 12px;
}

.o-btn {
  margin-top: 24px;
}

.o-note {
  margin-top: 12px;
}
</style>
