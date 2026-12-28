<script setup lang="ts">
import { withBase } from 'vitepress'
import { languagePages } from '../languages'
import BuiltWith from './BuiltWith.vue'
import FactGrid from './FactGrid.vue'
import PublishList from './PublishList.vue'
import ReadyAndYours from './ReadyAndYours.vue'
import RowList from './RowList.vue'
import SiteHero from './SiteHero.vue'

// The page starts from the framework, and shows no code: the page of each language does.
const languages = languagePages.map(({ name, line, link }) => ({ name, text: line, link }))

const yours = [
  { name: 'Your code', text: 'Orbel is open source, under the MIT licence. Nothing is kept for paying customers.' },
  { name: 'Your server', text: 'Run it where you choose, in the country you choose.' },
  { name: 'Your database', text: 'Start with nothing to install. Move to PostgreSQL or MySQL with one setting.' },
]
</script>

<template>
  <div>
    <SiteHero shape="quarter" :title="['Easy to build.', 'Hard to break.']" lead="The open source framework for production APIs, in PHP, Go, Rust, Node.js and Kotlin.">
      <a class="o-btn" href="#languages">Choose your language</a>
      <a class="o-btn line" href="https://github.com/orbelhq">GitHub</a>
    </SiteHero>
    <BuiltWith />
    <section id="languages" class="o-page o-chapter languages">
      <div>
        <h2 class="o-say">Keep the language your team knows.</h2>
        <p class="o-text">Five languages, one way to work: the same commands, and projects sorted the same way.</p>
      </div>
      <RowList :rows="languages" large />
    </section>
    <ReadyAndYours />
    <PublishList />
    <section class="o-page o-chapter">
      <h2 class="o-say">What you build belongs to you.</h2>
      <FactGrid :facts="yours" />
    </section>
    <section class="o-page o-chapter start">
      <div>
        <h2 class="o-say">What will you build first?</h2>
        <p class="o-text">The documentation takes you from an empty folder to your first API.</p>
        <a class="o-btn" :href="withBase('/docs')">Read the documentation</a>
      </div>
      <div>
        <h3>You would rather not start alone?</h3>
        <p class="o-text">A few companies can <a :href="withBase('/companies')">build a first part with us</a>. Agencies can <a :href="withBase('/partners')">become partners</a>.</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.languages {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: 32px var(--o-gutter);
  scroll-margin-top: 0;
}

.languages .o-text {
  max-width: 36ch;
  margin-top: 16px;
}

.languages :deep(.row) {
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
}

.start {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 40px var(--o-gutter);
}

.start .o-text {
  max-width: 44ch;
  margin-top: 12px;
}

.start .o-btn {
  margin-top: 24px;
}

.start > div + div {
  align-self: start;
  padding-left: var(--o-gutter);
  border-left: 1px solid var(--vp-c-divider);
}

.start h3 {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

@media (max-width: 860px) {
  .languages,
  .start {
    grid-template-columns: minmax(0, 1fr);
  }

  .start > div + div {
    padding: 28px 0 0;
    border-top: 1px solid var(--vp-c-divider);
    border-left: 0;
  }
}

@media (max-width: 760px) {
  .languages :deep(.row) {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
