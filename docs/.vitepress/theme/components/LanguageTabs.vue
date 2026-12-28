<script setup lang="ts">
import { withBase } from 'vitepress'
import { ref } from 'vue'
import { languagePages } from '../languages'
import { data as samples } from '../samples.data'
import CodeSample from './CodeSample.vue'

// One rule in the five languages, one at a time, with the way to the page of each.
const chosen = ref(languagePages[0].slug)
</script>

<template>
  <div>
    <fieldset>
      <legend class="visually-hidden">Language</legend>
      <label v-for="{ slug, name } in languagePages" :key="slug">
        <input v-model="chosen" class="o-choice" type="radio" name="language" :value="slug" />
        {{ name }}
      </label>
    </fieldset>
    <div v-for="{ slug, name, line, link } in languagePages" v-show="chosen === slug" :key="slug" class="language">
      <div>
        <h3>{{ name }}</h3>
        <p class="o-text">{{ line }}</p>
        <a class="o-btn" :href="withBase(link)">Orbel for {{ name }}</a>
      </div>
      <CodeSample :sample="samples[slug].rule" />
    </div>
  </div>
</template>

<style scoped>
fieldset {
  display: flex;
  overflow-x: auto;
  min-width: 0;
  gap: 32px;
  margin: 32px 0 0;
  padding: 0;
  border: 0;
  border-bottom: 1px solid var(--vp-c-divider);
}

label {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  min-height: 48px;
  border-bottom: 2px solid transparent;
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
  cursor: pointer;
}

label:hover,
label:has(:checked) {
  color: var(--vp-c-text-1);
}

label:has(:checked) {
  border-color: var(--vp-c-text-1);
  font-weight: 500;
}

label:has(:focus-visible) {
  outline: 2px solid var(--vp-c-text-1);
  outline-offset: -2px;
}

.language {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 32px clamp(40px, 6vw, 88px);
  min-height: 330px; /* the longest sample, so that the page does not move */
  margin-top: 32px;
}

h3 {
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.o-text {
  max-width: 34ch;
  margin-top: 8px;
}

.o-btn {
  margin-top: 24px;
}

figure {
  align-self: start;
}

@media (max-width: 860px) {
  fieldset {
    gap: 24px;
  }

  .language {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
