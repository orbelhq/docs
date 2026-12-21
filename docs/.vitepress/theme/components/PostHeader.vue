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
    <a :href="withBase('/blog/')">← Blog</a>
    <p><b>{{ frontmatter.category }}</b> · {{ date }} · {{ frontmatter.author ?? 'The Orbel team' }}</p>
  </div>
</template>

<style scoped>
.post-header {
  display: grid;
  gap: 28px;
  margin-bottom: 20px;
  font: 500 13px var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
}

a:hover {
  color: var(--vp-c-text-1);
}

b {
  color: var(--vp-c-brand-1);
  font-weight: 500;
}
</style>
