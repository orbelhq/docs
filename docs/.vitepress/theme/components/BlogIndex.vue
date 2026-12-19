<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as posts } from '../blog.data'

const filters = ['All', 'Release', 'Product', 'Guide'].filter(
  (name) => name === 'All' || posts.some((post) => post.category === name),
)
const filter = ref('All')
const shown = computed(() => posts.filter((post) => filter.value === 'All' || post.category === filter.value))
const [featured] = posts

function format(date: string): string {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <div class="o-frame">
    <section class="o-sec head">
      <h1>Blog</h1>
      <p class="o-lead">Releases, guides and what we are building next.</p>
      <div class="filters" role="group" aria-label="Filter the posts">
        <button v-for="name in filters" :key="name" :aria-pressed="filter === name" @click="filter = name">
          {{ name === 'All' ? 'All' : `${name}s` }}
        </button>
      </div>
    </section>
    <section v-if="filter === 'All'" class="o-sec feature-wrap">
      <a class="feature" :href="withBase(featured.url)">
        <div class="cover"><img :src="withBase('/mark-dark.svg')" alt="" /></div>
        <div>
          <p class="meta"><b>{{ featured.category }}</b> · {{ format(featured.date) }}</p>
          <h2>{{ featured.title }}</h2>
          <p class="excerpt">{{ featured.excerpt }}</p>
          <span class="o-link">Read the post →</span>
        </div>
      </a>
    </section>
    <section class="o-sec list-wrap">
      <div class="list">
        <a v-for="post in filter === 'All' ? shown.slice(1) : shown" :key="post.url" :href="withBase(post.url)">
          <span class="meta"><b>{{ post.category }}</b> · {{ format(post.date) }}</span>
          <span>
            <span class="title">{{ post.title }}</span>
            <span class="excerpt">{{ post.excerpt }}</span>
          </span>
          <span class="arrow">→</span>
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.head {
  border-bottom: 0;
  padding-bottom: 40px;
}

h1 {
  font-size: clamp(40px, 5vw, 64px);
  letter-spacing: -0.045em;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 28px;
}

.filters button {
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  color: var(--vp-c-text-2);
  font-size: 14px;
}

.filters button[aria-pressed='true'] {
  border-color: var(--o-ink);
  background: var(--o-ink);
  color: var(--o-bg);
}

.feature-wrap,
.list-wrap {
  padding-top: 0;
  border-bottom: 0;
}

.feature {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: clamp(28px, 4vw, 56px);
  align-items: center;
}

.cover {
  display: grid;
  place-items: center;
  aspect-ratio: 16 / 10;
  border-radius: 12px;
  background: var(--o-deep);
}

.cover img {
  width: 26%;
}

.feature h2 {
  margin-top: 12px;
  font-size: clamp(28px, 3vw, 38px);
}

.feature .excerpt {
  margin: 14px 0 20px;
  color: var(--vp-c-text-2);
  font-size: 16.5px;
}

.meta {
  font: 500 12.5px var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
}

.meta b {
  color: var(--vp-c-brand-1);
  font-weight: 500;
}

.list {
  border-top: 1px solid var(--vp-c-divider);
}

.list a {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr) 24px;
  gap: 8px 32px;
  align-items: baseline;
  padding: 24px 0;
  border-bottom: 1px solid var(--vp-c-divider);
}

.title {
  display: block;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.015em;
}

.list .excerpt {
  display: block;
  margin-top: 6px;
  color: var(--vp-c-text-2);
  font-size: 15px;
}

.list a:hover .title {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
}

@media (max-width: 860px) {
  .feature,
  .list a {
    grid-template-columns: 1fr;
  }

  .arrow {
    display: none;
  }
}
</style>
