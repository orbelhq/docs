<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { isDocs } from '../guides'
import { menu } from '../menu'
import { accounts } from '../social'
import WordMark from './WordMark.vue'

// The site footer, under every page of the site; the documentation has none.
const { page } = useData()
const shown = computed(() => !isDocs(page.value.relativePath))
</script>

<template>
  <footer v-if="shown" class="foot o-night">
    <div class="o-page">
      <div class="cols">
        <div class="sign">
          <p>Open source,<br />free to use.</p>
          <ul>
            <li v-for="account in accounts" :key="account.name">
              <a :href="account.link" :aria-label="account.name"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="account.icon" fill="currentColor" /></svg></a>
            </li>
          </ul>
          <small>© 2026 Orbel, MIT license</small>
        </div>
        <nav v-for="{ name, items } in menu" :key="name" :aria-label="name">
          <h2>{{ name }}</h2>
          <a v-for="item in items" :key="item.name" :href="withBase(item.link)">{{ item.name }}</a>
          <a v-if="name === 'Learn'" :href="withBase('/docs')">Documentation</a>
        </nav>
        <nav aria-label="Project">
          <h2>Project</h2>
          <a href="https://github.com/orbelhq/station">Station</a>
          <a href="https://github.com/orbelhq/.github/blob/main/CONTRIBUTING.md">Contributing</a>
          <a href="https://github.com/orbelhq/.github/blob/main/CODE_OF_CONDUCT.md">Code of conduct</a>
          <a :href="withBase('/status')">Status</a>
        </nav>
        <nav aria-label="Site">
          <h2>Site</h2>
          <a :href="withBase('/legal')">Legal notice</a>
          <a href="/sitemap.xml">Sitemap</a>
          <a href="/blog/feed.xml">Blog feed</a>
          <a href="/llms.txt">llms.txt</a>
        </nav>
      </div>
      <WordMark />
    </div>
  </footer>
</template>

<style scoped>
.foot {
  border-top: 1px solid var(--vp-c-divider);
}

.foot .o-page {
  padding-top: clamp(56px, 6vw, 96px);
}

.cols {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) repeat(5, minmax(0, 1fr));
  gap: 48px var(--o-gutter);
  margin-bottom: clamp(56px, 6vw, 96px);
}

/* What the project is, then who signs it, on the last line of the menus. */
.sign {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
}

.sign p {
  max-width: 13ch;
  font-size: clamp(26px, 2.6vw, 36px);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1.1;
}

.sign ul {
  display: flex;
  gap: 4px;
  margin: 0 0 auto -12px;
  padding: 0;
  list-style: none;
}

.sign ul a {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  transition: background-color 0.16s ease-out, color 0.16s ease-out;
}

.sign ul a:hover {
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
}

.sign svg {
  width: 20px;
}

nav {
  display: grid;
  align-content: start;
  justify-items: start;
}

.foot h2,
.sign small {
  color: var(--vp-c-text-2);
  font-size: 15px;
  font-weight: 400;
  letter-spacing: 0;
  line-height: 1.5;
}

.foot h2 {
  margin-bottom: 12px;
}

nav a {
  padding: 5px 0;
  font-size: 19px;
  letter-spacing: -0.015em;
  line-height: 1.4;
}

nav a:hover {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 5px;
}

@media (max-width: 860px) {
  .cols {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sign {
    grid-column: 1 / -1;
  }

  .sign p {
    max-width: 20ch;
  }

  nav a {
    min-height: 44px;
    padding: 9px 0;
  }
}
</style>
