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
        <div>
          <h2 class="title">{{ post.title }}</h2>
          <p class="excerpt">{{ post.excerpt }}</p>
        </div>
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
  padding: 20px 0;
}

.posts li:first-child {
  border: 0;
}

time {
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 25px; /* on the line of the title */
}

.posts .title {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.excerpt {
  max-width: 62ch;
  margin-top: 6px;
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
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
