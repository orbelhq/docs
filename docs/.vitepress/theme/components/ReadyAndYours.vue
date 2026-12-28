<script setup lang="ts">
import { ref } from 'vue'

// Three things that an app needs: what Orbel brings to each one, and what is left to write.
const needs = [
  {
    id: 'sign-in',
    name: 'Customers sign in',
    ready: ['A password, and the session that follows', 'A one-time code, a passkey, Google or Apple', 'A stop for whoever tries a thousand passwords'],
    yours: 'What each customer can do once inside.',
  },
  {
    id: 'order',
    name: 'Someone places an order',
    ready: ['A check of every field that arrives', 'One order, even if they tap twice', 'A clear answer for your website and your app'],
    yours: 'What you sell, and at what price.',
  },
  {
    id: 'receipt',
    name: 'The receipt goes out',
    ready: ['An email, an SMS or a notification', 'Work that goes on after the customer has the answer', 'Another try when the email service is down'],
    yours: 'What the receipt says.',
  },
]

const chosen = ref(needs[0].id)
</script>

<template>
  <section class="o-page o-chapter">
    <h2 class="o-say">Write what makes your product different. <span>Orbel brings what every product needs.</span></h2>
    <div class="needs">
      <fieldset>
        <legend>In your app</legend>
        <label v-for="need in needs" :key="need.id" :class="{ on: chosen === need.id }">
          <input v-model="chosen" class="o-choice" type="radio" name="need" :value="need.id" />{{ need.name }}
        </label>
      </fieldset>
      <div class="panels">
        <div v-for="need in needs" :key="need.id" class="o-frame" :class="{ off: chosen !== need.id }">
          <div>
            <h3>Orbel brings</h3>
            <ul>
              <li v-for="line in need.ready" :key="line"><span class="o-sign yes">{{ line }}</span></li>
            </ul>
          </div>
          <div class="yours">
            <h3>You write</h3>
            <p>{{ need.yours }}</p>
          </div>
        </div>
      </div>
    </div>
    <p class="o-text also">Also there from the first day: files, roles, work at a fixed hour, logs, metrics, and a documentation written from your code.</p>
  </section>
</template>

<style scoped>
.o-say {
  max-width: 30ch;
}

.o-say span {
  color: var(--vp-c-text-2);
}

.needs {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: 24px var(--o-gutter);
  margin-top: 40px;
}

fieldset {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

legend {
  padding: 0 0 8px;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

label {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 60px;
  border-top: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
  font-size: var(--t-3);
  letter-spacing: -0.012em;
  line-height: 1.4;
  cursor: pointer;
}

label.on {
  color: var(--vp-c-text-1);
  font-weight: 500;
}

label.on::after {
  position: absolute;
  top: -1px;
  left: 0;
  width: 100%;
  height: 1px;
  background: currentColor;
  content: '';
}

label:hover {
  color: var(--vp-c-text-1);
}

label:has(:focus-visible) {
  outline: 2px solid var(--vp-c-text-1);
  outline-offset: 2px;
}

/* The three answers share one place, so that the page does not move from one to the next. */
.panels {
  display: grid;
}

.panels > * {
  display: grid;
  grid-area: 1 / 1;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  align-self: stretch;
}

.off {
  visibility: hidden;
}

.o-frame > div {
  padding: 24px;
}

.yours {
  border-left: 1px solid var(--vp-c-divider);
}

h3 {
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  font-weight: 400;
  letter-spacing: 0;
  line-height: 1.5;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  margin-top: 16px;
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

li .o-sign {
  display: block;
  padding-left: 28px;
}

li .o-sign::before {
  margin-left: -28px;
}

.yours p {
  margin-top: 16px;
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
  text-wrap: balance;
}

.also {
  max-width: 62ch;
  margin-top: 24px;
}

@media (max-width: 860px) {
  .needs {
    grid-template-columns: minmax(0, 1fr);
  }

  label {
    min-height: 48px;
  }
}

@media (max-width: 600px) {
  .panels > * {
    grid-template-columns: minmax(0, 1fr);
  }

  .o-frame > div {
    padding: 20px;
  }

  .yours {
    border-top: 1px solid var(--vp-c-divider);
    border-left: 0;
  }
}
</style>
