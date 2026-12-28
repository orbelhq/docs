<script setup lang="ts">
// Questions that open one by one. The browser opens and closes them, no script needed.
defineProps<{ questions: { ask: string; answer: string }[] }>()
</script>

<template>
  <div>
    <details v-for="question in questions" :key="question.ask">
      <summary>{{ question.ask }}</summary>
      <p class="o-text">{{ question.answer }}</p>
    </details>
  </div>
</template>

<style scoped>
details {
  border-bottom: 1px solid var(--vp-c-divider);
}

summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 16px 0;
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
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
  padding-bottom: 20px;
}
</style>
