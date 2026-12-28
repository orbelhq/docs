<script setup lang="ts">
import { withBase } from 'vitepress'
import { data as posts } from '../blog.data'
import PostList from './PostList.vue'
import SiteHero from './SiteHero.vue'
</script>

<template>
  <div>
    <SiteHero :title="['Blog']" lead="News from Orbel.">
      <template #lead><a class="o-link" :href="withBase('/blog/feed.xml')" target="_blank">Follow by RSS</a></template>
    </SiteHero>
    <PostList class="o-page o-rows" :posts="posts" />
  </div>
</template>
