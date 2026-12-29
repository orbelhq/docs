<script setup lang="ts">
import { withBase } from 'vitepress'
import { data as posts } from '../blog.data'
import { contact } from '../contact'
import NextStep from './NextStep.vue'
import PostList from './PostList.vue'
import SiteHero from './SiteHero.vue'
</script>

<template>
  <div>
    <SiteHero :title="['Blog']" lead="Written by the people who make Orbel.">
      <template #lead><a class="o-link" :href="withBase('/blog/feed.xml')" target="_blank">Follow by RSS</a></template>
    </SiteHero>
    <section class="o-page o-rows">
      <PostList v-if="posts.length" :posts="posts" />
      <p v-else class="o-text">There is no article yet. To see how you will work with Orbel, read <a class="o-link" :href="withBase('/docs')">the documentation</a>.</p>
    </section>
    <NextStep title="Read the first one when it comes out." text="Add the blog to your RSS reader. We do not ask for your email address." note="A subject to suggest opens a public page on GitHub." action="Follow by RSS" link="/blog/feed.xml">
      <a class="o-btn line" :href="contact">Suggest a subject</a>
    </NextStep>
  </div>
</template>

