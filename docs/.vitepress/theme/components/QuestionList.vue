<script setup lang="ts">
import QuestionItems from './QuestionItems.vue'

// The questions a visitor still has at the end of a page, beside their title.
defineProps<{ title: string; questions: { ask: string; answer: string }[] }>()
</script>

<template>
  <section class="o-page o-chapter questions">
    <h2>{{ title }}</h2>
    <QuestionItems :questions="questions" />
  </section>
</template>

<style scoped>
.questions {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: 32px var(--o-gutter);
}

@media (max-width: 760px) {
  .questions {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
