<script setup lang="ts">
import { withBase } from 'vitepress'
import type { Post } from '../blog.data'

// Each post by its subject, in large letters, then its title, what it says and its date.
defineProps<{ posts: Post[] }>()

function format(date: string): string {
  return new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <ul class="posts">
    <li v-for="post in posts" :key="post.url">
      <a :href="withBase(post.url)">
        <p class="subject">{{ post.subject }}</p>
        <div>
          <h2 class="title">{{ post.title }}</h2>
          <p class="excerpt">{{ post.excerpt }}</p>
          <time :datetime="post.date">{{ format(post.date) }}</time>
        </div>
      </a>
    </li>
  </ul>
</template>

<style scoped>
.posts {
  margin: 0;
  padding: 0;
  list-style: none;
}

.posts li {
  border-top: 1px solid var(--vp-c-text-1);
}

.posts a {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px var(--o-gutter);
  padding: 32px 0 56px;
}

.subject {
  font-size: calc(var(--o-display) * 0.75);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1;
  transition: color 0.16s ease-out;
}

.posts a:hover .subject {
  color: var(--o-earth);
}

.posts .title {
  max-width: 28ch;
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.excerpt {
  max-width: 54ch;
  margin-top: 12px;
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

time {
  display: block;
  margin-top: 16px;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

@media (max-width: 860px) {
  .posts a {
    grid-template-columns: minmax(0, 1fr);
    padding: 24px 0 40px;
  }

  .subject {
    font-size: 2.75rem;
  }

  .posts .title {
    font-size: var(--t-3);
    letter-spacing: -0.012em;
    line-height: 1.4;
  }
}
</style>
