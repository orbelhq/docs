<script setup lang="ts">
// Questions with their answers in view, beside the title.
defineProps<{ title: string; questions: { ask: string; answer: string }[] }>()
</script>

<template>
  <section class="o-page o-part">
    <div class="o-halves">
      <h2 class="o-say">{{ title }}</h2>
      <div>
        <div v-for="question in questions" :key="question.ask" class="question">
          <h3 class="o-name">{{ question.ask }}</h3>
          <p class="o-text">{{ question.answer }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.o-say {
  max-width: 20ch;
}

.o-text {
  max-width: 54ch;
  margin-top: 8px;
}

.question + .question {
  margin-top: 32px;
}

</style>
