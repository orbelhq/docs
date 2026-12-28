<script setup lang="ts">
// Questions with their answers in view. Each page has its own look: side by side, on lines, or beside the title.
defineProps<{ title: string; look: 'grid' | 'lines' | 'beside'; questions: { ask: string; answer: string }[] }>()
</script>

<template>
  <section class="o-page o-chapter" :class="look">
    <h2 class="o-say">{{ title }}</h2>
    <div class="questions">
      <div v-for="question in questions" :key="question.ask">
        <h3>{{ question.ask }}</h3>
        <p class="o-text">{{ question.answer }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.questions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 40px clamp(40px, 6vw, 88px);
  margin-top: 40px;
}

h3 {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.o-text {
  max-width: 54ch;
  margin-top: 8px;
}

.lines .questions {
  grid-template-columns: minmax(0, 1fr);
  gap: 0;
  margin-top: 16px;
}

.lines .questions > div {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px var(--o-gutter);
  align-items: baseline;
  padding: 20px 0;
  border-bottom: 1px solid var(--vp-c-divider);
}

.lines .o-text {
  margin-top: 0;
}

.beside {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: 28px var(--o-gutter);
}

.beside .questions {
  grid-template-columns: minmax(0, 1fr);
  gap: 28px;
  margin-top: 4px;
}

@media (max-width: 760px) {
  .beside,
  .lines .questions > div {
    grid-template-columns: minmax(0, 1fr);
  }

  .grid .questions {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }
}
</style>
