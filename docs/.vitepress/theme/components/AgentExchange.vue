<script setup lang="ts">
// A change made by an AI agent, and what Orbel does with it. The mistake is always the one of the agent.
defineProps<{ title: string; text: string; lines: { who: string; words: string }[]; note: string }>()
</script>

<template>
  <div class="o-panel exchange">
    <div>
      <h2 class="o-say">{{ title }}</h2>
      <p>{{ text }}</p>
    </div>
    <div>
      <dl>
        <div v-for="line in lines" :key="line.words" :class="{ orbel: line.who === 'Orbel' }">
          <dt>{{ line.who }}</dt>
          <dd>{{ line.words }}</dd>
        </div>
      </dl>
      <p>{{ note }}</p>
    </div>
  </div>
</template>

<style scoped>
.exchange {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
  gap: 32px clamp(28px, 5vw, 72px);
}

p {
  margin-top: 16px;
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
  text-wrap: pretty;
}

dl {
  margin: 0;
}

dl div {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  align-items: baseline;
  padding: 16px 0;
  border-bottom: 1px solid var(--vp-c-divider);
}

dl div:first-child {
  padding-top: 0;
}

dt {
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

.orbel :is(dt, dd) {
  font-weight: 500;
}

@media (max-width: 860px) {
  .exchange {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
