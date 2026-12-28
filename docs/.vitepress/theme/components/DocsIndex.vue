<script setup lang="ts">
import { withBase } from 'vitepress'
import { firstPage, guides, latest, type GuideLanguage } from '../guides'
import SiteHero from './SiteHero.vue'

// What makes each guide its own, in one line.
const lines: Record<GuideLanguage, string> = {
  php: 'One class per file, and nothing to connect.',
  go: 'Short packages, and errors returned as values.',
  rust: 'Your fields are read at compile time.',
  node: 'Strict TypeScript, with ES modules.',
  kotlin: 'Data classes, and a typed list of routes.',
}

const pages = [
  { name: 'Introduction', page: firstPage },
  { name: 'Write a rule', page: 'write-a-rule' },
  { name: 'Read a project', page: 'structure' },
  { name: 'Declare a route', page: 'routes' },
]

const languages = (Object.keys(guides) as GuideLanguage[]).map((slug) => ({
  slug,
  name: guides[slug].name,
  line: lines[slug],
  base: withBase(`/${slug}/${latest(slug)}/`),
}))
</script>

<template>
  <div>
    <SiteHero shape="steps" :title="['Documentation']" lead="Choose your language. The five guides teach the same Orbel, each in its own way." />
    <section class="o-page o-rows">
      <article v-for="language in languages" :id="language.slug" :key="language.slug">
        <div>
          <h2><a :href="language.base + firstPage">{{ language.name }}</a></h2>
          <p class="o-text">{{ language.line }}</p>
        </div>
        <ul>
          <li v-for="{ name, page } in pages" :key="page">
            <a :href="language.base + page" :aria-label="`${name}, ${language.name}`">
              {{ name }}
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.75" /></svg>
            </a>
          </li>
        </ul>
      </article>
      <p class="o-text state">The guides are a preview of Orbel 4.0, the first official version. You cannot install it yet. The <a :href="withBase('/blog/')">blog</a> tells the news.</p>
    </section>
  </div>
</template>

<style scoped>
article {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 20px var(--o-gutter);
  padding: 36px 0;
  border-bottom: 1px solid var(--vp-c-divider);
}

article:first-child {
  padding-top: 0;
}

article .o-text {
  margin-top: 8px;
}

ul {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 var(--o-gutter);
  margin: 0;
  padding: 0;
  list-style: none;
}

li a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 44px;
  font-size: var(--t-1);
  font-weight: 500;
  line-height: 1.5;
}

svg {
  color: var(--vp-c-text-2);
  transition: transform 0.16s ease-out;
}

a:hover {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 5px;
}

li a:hover svg {
  transform: translateX(3px);
}

.state {
  max-width: 58ch;
  margin-top: 36px;
}

@media (max-width: 760px) {
  article {
    grid-template-columns: minmax(0, 1fr);
    padding: 28px 0;
  }

  ul {
    gap: 0 24px;
  }
}
</style>
