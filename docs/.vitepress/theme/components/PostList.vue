<script setup lang="ts">
import { withBase } from 'vitepress'
import type { Post } from '../blog.data'

// Posts as plain lines: the date, the title and what the post says.
defineProps<{ posts: Post[] }>()

function format(date: string): string {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <ul class="posts">
    <li v-for="post in posts" :key="post.url">
      <a :href="withBase(post.url)">
        <time :datetime="post.date">{{ format(post.date) }}</time>
        <span>
          <span class="title">{{ post.title }}</span>
          <span class="excerpt">{{ post.excerpt }}</span>
        </span>
      </a>
    </li>
  </ul>
</template>

<style scoped>
.posts {
  list-style: none;
}

.posts li {
  border-top: 1px solid var(--vp-c-divider);
}

.posts a {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 10fr);
  gap: 8px var(--o-gutter);
  padding: 28px 0;
}

.posts li:first-child {
  border: 0;
}

time {
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
  line-height: 28px;
}

.title {
  display: block;
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.excerpt {
  display: block;
  max-width: 62ch;
  margin-top: 6px;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

.posts a:hover .title {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
}

@media (max-width: 860px) {
  .posts a {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
