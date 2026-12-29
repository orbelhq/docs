<script setup lang="ts">
import { withBase } from 'vitepress'

// The end of a page, in black: one sentence, and the one thing to do next. A second button goes in the slot.
defineProps<{ title: string; text: string; action: string; link: string; note?: string }>()
</script>

<template>
  <section class="o-night o-part">
    <div class="o-page o-halves">
      <div>
        <h2>{{ title }}</h2>
        <p class="o-text">{{ text }}</p>
      </div>
      <div class="do">
        <div class="buttons"><a class="o-btn" :href="withBase(link)">{{ action }}</a><slot /></div>
        <p v-if="note" class="o-note">{{ note }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* A thin line keeps the end of the page apart from the footer, black too. */
.o-night {
  border-bottom: 1px solid var(--vp-c-divider);
}

.o-halves h2 {
  max-width: 22ch;
  font-size: var(--t-6);
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.o-text {
  max-width: 46ch;
  margin-top: 12px;
}

/* The buttons start on the line of the title. */
.do {
  padding-top: 4px;
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.do .o-note {
  max-width: 40ch;
  margin-top: 16px;
}
</style>
