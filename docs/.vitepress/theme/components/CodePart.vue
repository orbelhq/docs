<script setup lang="ts">
import type { Sample } from '../samples.data'
import CodeSample from './CodeSample.vue'
import MoreLink from './MoreLink.vue'

// A few words on the left, and the code they speak about on the right.
defineProps<{ part: { name: string; text: string; page: string; action: string }; guide: string; sample: Sample }>()
</script>

<template>
  <div class="part">
    <div>
      <h3>{{ part.name }}</h3>
      <p class="o-text">{{ part.text }}</p>
      <MoreLink :link="guide + part.page" :name="part.action" />
    </div>
    <CodeSample :sample="sample" />
  </div>
</template>

<style scoped>
.part {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: 20px var(--o-gutter);
  margin-top: 40px;
}

h3 {
  margin-bottom: 8px;
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.o-text {
  max-width: 34ch;
}

@media (max-width: 860px) {
  .part {
    grid-template-columns: minmax(0, 1fr);
  }

  .o-text {
    max-width: 52ch;
  }
}
</style>
