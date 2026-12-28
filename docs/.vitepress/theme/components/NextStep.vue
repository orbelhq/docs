<script setup lang="ts">
import { withBase } from 'vitepress'

// The end of a page: one sentence, and the one thing to do next. `text` says what happens after it.
defineProps<{ title: string; action: string; link: string; text?: string; note?: string }>()
</script>

<template>
  <section class="o-page o-chapter">
    <div class="end">
      <h2 class="o-say">{{ title }}</h2>
      <div>
        <p v-if="text" class="o-text">{{ text }}</p>
        <a class="o-btn" :href="withBase(link)">{{ action }}</a>
        <slot />
        <p v-if="note" class="o-note">{{ note }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.end {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px var(--o-gutter);
  padding-top: 48px;
  border-top: 1px solid var(--vp-c-text-1);
}

h2 {
  max-width: 20ch;
}

.o-text {
  max-width: 52ch;
  margin-bottom: 24px;
}

.o-note {
  margin-top: 12px;
}

@media (max-width: 760px) {
  .end {
    grid-template-columns: minmax(0, 1fr);
    padding-top: 32px;
  }
}
</style>
