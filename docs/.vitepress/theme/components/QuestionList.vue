<script setup lang="ts">
// The questions a visitor still has at the end of a page. The browser opens and closes them, no script needed.
defineProps<{ title: string; questions: { ask: string; answer: string }[] }>()
</script>

<template>
  <section class="o-page o-chapter questions">
    <h2>{{ title }}</h2>
    <div>
      <details v-for="question in questions" :key="question.ask">
        <summary>{{ question.ask }}</summary>
        <p class="o-text">{{ question.answer }}</p>
      </details>
    </div>
  </section>
</template>

<style scoped>
.questions {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: 32px var(--o-gutter);
}

details {
  border-bottom: 1px solid var(--vp-c-divider);
}

summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 22px 0;
  font-size: clamp(20px, 1.9vw, 25px);
  letter-spacing: -0.025em;
  line-height: 1.3;
  list-style: none;
  cursor: pointer;
}

details:first-child summary {
  padding-top: 0;
}

summary::-webkit-details-marker {
  display: none;
}

/* A plus, that becomes a minus when the answer is open. */
summary::after {
  flex: none;
  width: 16px;
  height: 16px;
  background:
    linear-gradient(currentColor, currentColor) center / 16px 1.5px no-repeat,
    linear-gradient(currentColor, currentColor) center / 1.5px 16px no-repeat;
  content: '';
}

[open] summary::after {
  background: linear-gradient(currentColor, currentColor) center / 16px 1.5px no-repeat;
}

summary:hover {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 5px;
}

p {
  max-width: 58ch;
  padding-bottom: 26px;
}

@media (max-width: 760px) {
  .questions {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
