<script setup lang="ts">
import { withBase } from 'vitepress'
import LanguageList from './LanguageList.vue'

// The plan of a guide.
const plan = [
  ['Get started', 'Create a project, write a first rule, read what you received.'],
  ['The business', 'Rules, actions, events, and how two parts of a business talk.'],
  ['The API', 'Addresses, input, answers and errors.'],
  ['Security', 'Sign-in, roles and limits.'],
  ['Data', 'Databases, migrations, files.'],
  ['Production', 'Going live, backups, logs and measures.'],
]
</script>

<template>
  <div class="docs-index">
    <h1>Documentation</h1>
    <p class="o-lead">The guides come with Orbel 4.0, the first official version. Until then, each language has its repository to follow, and the <a class="o-link" :href="withBase('/blog/')">blog</a> tells the news.</p>
    <LanguageList />

    <h2>What the guides will cover</h2>
    <dl>
      <div v-for="[title, text] in plan" :key="title">
        <dt>{{ title }}</dt>
        <dd>{{ text }}</dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.docs-index {
  max-width: calc(736px + 2 * var(--o-edge));
  margin: 0 auto;
  padding: 72px var(--o-edge) 128px;
}

h1 {
  font-size: clamp(32px, 4vw, 44px);
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 1.1;
}

.o-lead {
  margin: 16px 0 48px;
}

h2 {
  margin-top: 80px;
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.035em;
  line-height: 1.15;
}

dl {
  margin: 24px 0 0;
}

dl div {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  gap: 4px 32px;
  padding: 18px 0;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 17px;
  line-height: 1.55;
}

dt {
  font-weight: 600;
}

dd {
  margin: 0;
  color: var(--vp-c-text-2);
}

@media (max-width: 600px) {
  dl div {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
