<script setup lang="ts">
// A text, and beside it a frame of short lines: who, then their words. The line that matters is black.
// In an exchange with an AI agent, the mistake is always the one of the agent.
// `stacked` puts the text above the frame, where the page already has a menu beside it.
defineProps<{ title: string; text: string; note?: string; name: string; lines: { who: string; words: string; strong?: boolean; sign?: 'yes' | 'no' }[]; stacked?: boolean }>()
</script>

<template>
  <div class="exchange" :class="{ stacked }">
    <div>
      <h2 class="o-say">{{ title }}</h2>
      <p class="o-text">{{ text }}</p>
      <p v-if="note" class="o-text">{{ note }}</p>
    </div>
    <div class="o-frame">
      <p class="o-frame-name">{{ name }}</p>
      <dl>
        <div v-for="line in lines" :key="line.words" :class="{ strong: line.strong }">
          <dt>{{ line.who }}</dt>
          <dd><span :class="line.sign && ['o-sign', line.sign]">{{ line.words }}</span></dd>
        </div>
      </dl>
    </div>
  </div>
</template>

<style scoped>
.exchange {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 40px clamp(40px, 6vw, 88px);
}

.stacked {
  grid-template-columns: minmax(0, 1fr);
  gap: 32px;
}

.o-text {
  max-width: 44ch;
  margin-top: 16px;
}

.stacked .o-text {
  max-width: 62ch;
  margin-top: 12px;
}

dl {
  margin: 0;
}

dl div {
  display: grid;
  grid-template-columns: 128px minmax(0, 1fr);
  align-items: baseline;
  padding: 16px 24px;
}

dl div + div {
  border-top: 1px solid var(--vp-c-divider);
}

dt {
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

dd {
  margin: 0;
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

.strong {
  background: var(--vp-c-text-1);
}

.strong :is(dt, dd) {
  color: var(--vp-c-bg);
}

.strong dd {
  font-weight: 500;
}

@media (max-width: 860px) {
  .exchange {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 480px) {
  dl div {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
    padding: 16px 20px;
  }
}
</style>
