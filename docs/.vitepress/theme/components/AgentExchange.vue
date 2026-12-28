<script setup lang="ts">
// A change made by an AI agent, and what Orbel does with it. The mistake is always the one of the agent.
// `stacked` puts the text above the exchange, where the page already has a menu beside it.
defineProps<{ title: string; text: string; lines: { who: string; words: string }[]; note: string; stacked?: boolean }>()
</script>

<template>
  <div class="exchange" :class="{ stacked }">
    <div>
      <h2 class="o-say">{{ title }}</h2>
      <p class="o-text">{{ text }}</p>
      <p class="o-text">{{ note }}</p>
    </div>
    <div class="o-frame">
      <p class="o-frame-name">A change, by an AI agent</p>
      <dl>
        <div v-for="line in lines" :key="line.words" :class="{ orbel: line.who === 'Orbel' }">
          <dt>{{ line.who }}</dt>
          <dd>{{ line.words }}</dd>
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
  grid-template-columns: 104px minmax(0, 1fr);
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

/* The answers of Orbel stand out: they are what the page is about. */
.orbel {
  background: var(--vp-c-text-1);
}

.orbel :is(dt, dd) {
  color: var(--vp-c-bg);
}

.orbel dd {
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
