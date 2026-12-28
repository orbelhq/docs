<script setup lang="ts">
// What Orbel asks before a version of an example shop goes online. The two buttons are a drawing.
const opens = [
  { what: 'Refund an order', who: 'The shop team' },
  { what: 'Read all the receipts', who: 'Everyone', wrong: true },
]
</script>

<template>
  <section class="o-page o-chapter publish">
    <div>
      <h2 class="o-say">Nothing opens without your yes.</h2>
      <p class="o-text">You, a colleague or an AI agent changed the code. Before the new version goes online, Orbel shows what it opens, and to whom.</p>
      <p class="o-text">All the receipts, open to everyone? That was not the plan. You say no, and your customers see no change.</p>
    </div>
    <div class="question">
      <h3>Publish this version?</h3>
      <p class="o-note">It opens:</p>
      <dl>
        <div v-for="line in opens" :key="line.what">
          <dt>{{ line.what }}</dt>
          <dd><span :class="{ wrong: line.wrong }">{{ line.who }}</span></dd>
        </div>
      </dl>
      <p class="o-note">Nothing else changes.</p>
      <p class="answers" aria-hidden="true"><span>No, go back</span><span>Yes, publish</span></p>
    </div>
  </section>
</template>

<style scoped>
.publish {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 40px var(--o-gutter);
  align-items: center;
}

.o-say {
  max-width: 16ch;
}

.publish .o-text {
  max-width: 46ch;
  margin-top: 16px;
}

.question {
  padding: clamp(24px, 3vw, 40px);
  border: 1px solid var(--vp-c-text-1);
  border-radius: var(--o-radius);
}

h3 {
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

dl {
  margin: 12px 0 0;
}

dl div {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 24px;
  padding: 16px 0;
  border-top: 1px solid var(--vp-c-divider);
  font-size: var(--t-3);
  letter-spacing: -0.012em;
  line-height: 1.4;
}

dl div:last-child {
  border-bottom: 1px solid var(--vp-c-divider);
}

dd {
  margin: 0;
  color: var(--vp-c-text-2);
}

.wrong {
  border-bottom: 3px solid var(--o-earth);
  color: var(--vp-c-text-1);
  font-weight: 500;
}

.o-note {
  margin-top: 16px;
}

.answers {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
  font-size: var(--t-1);
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.5;
}

.answers span {
  padding: 11px 20px;
  border: 1px solid var(--vp-c-text-1);
  border-radius: var(--o-radius-small);
}

.answers span:first-child {
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
}

@media (max-width: 860px) {
  .publish {
    grid-template-columns: minmax(0, 1fr);
  }

  .o-say {
    max-width: none;
  }
}
</style>
