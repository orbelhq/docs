<script setup lang="ts">
// One rule of an example shop, and what the API answers at four moments. The first two are before the limit.
// It works with style only, so the page needs no script to show the right answer.
const moments = [
  { day: 'Friday', hour: 'noon' },
  { day: 'Friday', hour: '4 pm' },
  { day: 'Friday', hour: '7 pm' },
  { day: 'Saturday', hour: '8 am' },
]
</script>

<template>
  <section class="o-page o-chapter work">
    <h2 class="o-say">Decide a rule once. Get the same answer everywhere.</h2>
    <p class="o-text same">A bike rental shop lets its customers cancel for free until 6 pm the day before. After that hour, it cannot rent the bike to someone else. Its website, its app and the hotel that books for its guests all ask the same API, so they all get the same answer.</p>
    <div class="o-panel">
      <fieldset>
        <legend class="o-text">The bike is booked for Saturday at 10 am. When does the customer cancel?</legend>
        <div class="line">
          <label v-for="(moment, index) in moments" :key="moment.day + moment.hour">
            <input class="o-choice" type="radio" name="moment" :class="{ late: index > 1 }" :checked="index === 1" />
            <span class="dot" />
            <span>{{ moment.day }}, {{ moment.hour }}</span>
          </label>
          <span class="limit">6 pm</span>
        </div>
      </fieldset>
      <div class="answer" role="status">
        <p class="yes">Cancelled. Nothing to pay.</p>
        <p class="no">Too late. Free cancellation ended at 6 pm.</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
h2 {
  max-width: 24ch;
}

.o-panel {
  margin-top: 40px;
}

fieldset {
  margin: 0;
  padding: 0;
  border: 0;
}

.line {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-top: 64px;
}

/* Black while it is free, faint after the limit. */
.line::before {
  position: absolute;
  top: 11px;
  right: 0;
  left: 0;
  height: 2px;
  background: linear-gradient(90deg, var(--vp-c-text-1) 50%, var(--vp-c-divider) 50%);
  content: '';
}

label {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 16px;
  padding-bottom: 8px;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
  cursor: pointer;
}

.dot {
  width: 24px;
  height: 24px;
  border: 2px solid var(--o-control);
  border-radius: 50%;
  background: var(--vp-c-bg);
}

label:hover .dot,
label:has(:checked) .dot {
  border-color: var(--vp-c-text-1);
}

label:has(:checked) {
  color: var(--vp-c-text-1);
  font-weight: 500;
}

label:has(:checked) .dot {
  background: var(--vp-c-text-1);
}

label:has(:focus-visible) .dot {
  outline: 2px solid var(--vp-c-text-1);
  outline-offset: 3px;
}

.limit {
  position: absolute;
  bottom: calc(100% + 2px);
  left: 50%;
  padding-bottom: 6px;
  font-size: var(--t-1);
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.5;
  transform: translateX(-50%);
}

.limit::after {
  position: absolute;
  top: 100%;
  left: 50%;
  width: 2px;
  height: 22px;
  background: var(--vp-c-text-1);
  content: '';
}

.answer {
  margin-top: 40px;
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.work:has(.late:checked) .yes,
.work:not(:has(.late:checked)) .no {
  display: none;
}

.same {
  max-width: 46ch;
  margin-top: 24px;
}

@media (max-width: 760px) {
  .line {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 32px;
  }

  .line::before {
    top: 22px;
    right: auto;
    bottom: 22px;
    left: 11px;
    width: 2px;
    height: auto;
    background: linear-gradient(var(--vp-c-text-1) 50%, var(--vp-c-divider) 50%);
  }

  label {
    grid-template-columns: 24px 1fr;
    align-items: center;
    justify-items: start;
    min-height: 64px;
    padding: 0;
    font-size: var(--t-2);
    letter-spacing: 0;
    line-height: 1.5;
  }

  .limit {
    top: 50%;
    right: 0;
    bottom: auto;
    left: auto;
    padding: 0;
    transform: translateY(-50%);
  }

  .limit::after {
    top: 50%;
    right: calc(100% + 12px);
    left: auto;
    width: calc(100vw - 2 * var(--o-edge) - 48px - 72px);
    height: 1px;
    background: var(--vp-c-divider);
  }
}
</style>
