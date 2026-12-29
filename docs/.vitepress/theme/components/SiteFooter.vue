<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { isGuidePage } from '../guides'
import { cloud, framework, groups } from '../menu'
import { accounts } from '../social'

// The site footer, under every page of the site; the documentation has none.
const { page } = useData()
const shown = computed(() => !isGuidePage(page.value.relativePath))
</script>

<template>
  <footer v-if="shown" class="foot o-night">
    <div class="o-page">
      <div class="cols">
        <div class="who">
          <a :href="withBase('/')"><img :src="withBase('/logo-dark.svg')" alt="Orbel, home" /></a>
          <p>The open source framework for production APIs, in PHP, Go, Rust, Node.js and Kotlin.</p>
        </div>
        <nav v-for="{ name, items } in [framework, ...groups]" :key="name" :aria-label="name">
          <h2>{{ name }}</h2>
          <a v-for="item in items" :key="item.name" :href="withBase(item.link)">{{ item.name }}</a>
        </nav>
        <nav aria-label="Orbel">
          <h2>Orbel</h2>
          <a :href="withBase(cloud.link)">{{ cloud.name }}</a>
          <a :href="withBase('/docs')">Documentation</a>
          <a href="https://github.com/orbelhq/station">Station</a>
          <a href="https://github.com/orbelhq/.github/blob/main/CONTRIBUTING.md">Contributing</a>
          <a href="https://github.com/orbelhq/.github/blob/main/CODE_OF_CONDUCT.md">Code of conduct</a>
        </nav>
      </div>
      <div class="base">
        <p>© 2026 Orbel, MIT license</p>
        <ul>
          <li><a :href="withBase('/legal')">Legal notice</a></li>
          <li><a :href="withBase('/status')">Status</a></li>
          <li><a href="/sitemap.xml">Sitemap</a></li>
          <li><a href="/blog/feed.xml">Blog feed</a></li>
          <li><a href="/llms.txt">llms.txt</a></li>
        </ul>
        <ul class="accounts">
          <li v-for="account in accounts" :key="account.name">
            <component :is="account.link ? 'a' : 'span'" :href="account.link" :role="account.link ? undefined : 'img'" :aria-label="account.link ? account.name : `${account.name}, not open yet`">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="account.icon" fill="currentColor" /></svg>
            </component>
          </li>
        </ul>
      </div>
    </div>
  </footer>
</template>

<style scoped>
/* In the dark guides, the page is black too: a line shows where it ends. */
:global(.dark .foot) {
  border-top: 1px solid var(--vp-c-divider);
}

.foot {
}

.foot .o-page {
  padding-top: clamp(48px, 4.5vw, 64px);
}

.cols {
  display: grid;
  grid-template-columns: minmax(0, 2fr) repeat(4, minmax(0, 1fr));
  gap: 48px var(--o-gutter);
}

.who a {
  display: inline-block;
}

.who img {
  height: 34px;
}

.who p {
  max-width: 34ch;
  margin-top: 16px;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  line-height: 1.5;
}

/* Under the links: who signs, the pages about the site, the accounts. */
.base {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 32px;
  margin-top: clamp(48px, 4.5vw, 64px);
  padding: 20px 0 28px;
  border-top: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  line-height: 1.5;
}

.base ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0 28px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.base :is(a, span) {
  display: flex;
  align-items: center;
  min-height: 44px;
}

.base a:hover {
  color: var(--vp-c-text-1);
}

.base .accounts {
  gap: 0 24px;
}

.accounts svg {
  width: 20px;
}

nav {
  display: grid;
  align-content: start;
  justify-items: start;
}

.foot h2 {
  margin-bottom: 8px;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  font-weight: 400;
  letter-spacing: 0;
  line-height: 1.5;
}

nav a {
  padding: 5px 0;
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

nav a:hover {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 5px;
}

@media (max-width: 53.75em) {
  .cols {
    grid-template-columns: repeat(auto-fit, minmax(min(8rem, 100%), 1fr));
  }

  .who {
    grid-column: 1 / -1;
  }

  nav a {
    min-height: 44px;
    padding: 9px 0;
  }
}
</style>
