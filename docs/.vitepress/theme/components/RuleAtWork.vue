<script setup lang="ts">
import { computed, ref } from 'vue'

// One rule of an example shop, and the answer that each of its channels gives at four moments.
const moments = [
  { name: 'Friday, noon', free: true },
  { name: 'Friday, 4 pm', free: true },
  { name: 'Friday, 7 pm', free: false },
  { name: 'Saturday, 8 am', free: false },
]
const places = ['The website', 'The app', 'The hotel']
const chosen = ref(moments[1].name)
const free = computed(() => moments.find(({ name }) => name === chosen.value)!.free)
</script>

<template>
  <section class="o-page o-chapter work">
    <div>
      <h2 class="o-say">Decide a rule once. Get the same answer everywhere.</h2>
      <p class="o-text">A bike rental shop lets its customers cancel for free until 6 pm the day before. After that hour, it cannot rent the bike to someone else.</p>
      <p class="o-text">Its website, its app and the hotel that books for its guests all ask the same API.</p>
    </div>
    <div class="o-frame">
      <p class="o-frame-name">A bike, booked for Saturday at 10 am</p>
      <fieldset>
        <legend>When does the customer cancel?</legend>
        <label v-for="{ name } in moments" :key="name">
          <input v-model="chosen" class="o-choice" type="radio" name="moment" :value="name" />
          {{ name }}
        </label>
      </fieldset>
      <dl aria-live="polite">
        <div v-for="place in places" :key="place">
          <dt>{{ place }}</dt>
          <dd><span class="o-sign" :class="free ? 'yes' : 'no'">{{ free ? 'Cancelled. Nothing to pay.' : 'Too late to cancel for free.' }}</span></dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.work {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 40px clamp(40px, 6vw, 88px);
}

.o-text {
  max-width: 44ch;
  margin-top: 16px;
}

fieldset {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin: 0;
  padding: 0 24px 24px;
  border: 0;
}

legend {
  padding: 24px 0 8px;
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

label {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 44px;
  padding: 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.4;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.16s ease-out;
}

label:hover {
  border-color: var(--vp-c-text-1);
}

label:has(:checked) {
  border-color: var(--vp-c-text-1);
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
}

label:has(:focus-visible) {
  outline: 2px solid var(--vp-c-text-1);
  outline-offset: 3px;
}

dl {
  margin: 0;
  padding: 0 24px 8px;
}

dl div {
  display: grid;
  grid-template-columns: 128px minmax(0, 1fr);
  align-items: baseline;
  padding: 16px 0;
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
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

@media (max-width: 1100px) {
  fieldset {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 860px) {
  .work {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 480px) {
  fieldset {
    padding: 0 20px 20px;
  }

  dl {
    padding: 0 20px 8px;
  }

  dl div {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
  }
}
</style>
