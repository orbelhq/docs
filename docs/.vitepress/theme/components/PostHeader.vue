<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { frontmatter, page } = useData()
const isPost = computed(() => page.value.filePath.startsWith('blog/') && page.value.filePath !== 'blog/index.md')
const date = computed(() =>
  new Date(frontmatter.value.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }),
)
</script>

<template>
  <div v-if="isPost" class="post-header">
    <a :href="withBase('/blog/')">Blog</a>
    <p>{{ date }}, {{ frontmatter.author ?? 'The Orbel team' }}</p>
  </div>
</template>

<style scoped>
.post-header {
  display: grid;
  gap: 32px;
  margin-bottom: 16px;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
}

a {
  justify-self: start;
  color: var(--vp-c-text-1);
  text-decoration: underline;
  text-decoration-color: var(--o-control);
  text-underline-offset: 4px;
}

a:hover {
  text-decoration-color: currentColor;
}
</style>
