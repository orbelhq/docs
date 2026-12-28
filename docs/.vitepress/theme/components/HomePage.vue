<script setup lang="ts">
import { withBase } from 'vitepress'
import { data as posts } from '../blog.data'
import { languagePages } from '../languages'
import AppScreens from './AppScreens.vue'
import BuiltWith from './BuiltWith.vue'
import MoreLink from './MoreLink.vue'
import NextStep from './NextStep.vue'
import PublishQuestion from './PublishQuestion.vue'
import RowList from './RowList.vue'
import SiteHero from './SiteHero.vue'
import WhereItRuns from './WhereItRuns.vue'

// The home page shows all of Orbel, one part after the other, in the order of the questions of a visitor: what it does, in
// which language, how a version goes online, where it runs, who can help, and what happens around it. No code here.
const help = [
  { name: 'A first project with us', text: 'We choose one useful part of your software and build it with your team. Open to a few companies.', link: '/companies' },
  { name: 'Partner agencies', text: 'An agency that knows Orbel will be able to build it for you. Agencies can join us now.', link: '/partners' },
  { name: 'Training', text: 'One course for the people who decide, one for the people who write the code. Coming later.', link: '/training' },
]

const around = [
  { name: 'Events', text: 'Evenings where we build an API live, from an idea of the audience.', link: '/events' },
  { name: 'Jobs', text: 'Companies that build with Orbel will publish their offers here.', link: '/jobs' },
  { name: 'Sponsors', text: 'Orbel is free. You can help the work move forward.', link: '/sponsors' },
]
</script>

<template>
  <div>
    <SiteHero shape="quarter" :title="['Easy to build.', 'Hard to break.']" lead="An open source framework for production APIs, and a team to help you build with it.">
      <a class="o-btn" :href="withBase('/docs')">Start building</a>
      <a class="o-btn line" href="#help">Build with us</a>
    </SiteHero>
    <BuiltWith />
    <AppScreens />
    <section id="languages" class="o-page o-chapter">
      <div class="o-title">
        <h2 class="o-say">Keep the language your team knows.</h2>
        <p class="o-text">The same commands and the same project in all five. A new developer, or an AI agent, knows where to look.</p>
      </div>
      <ul class="languages">
        <li v-for="{ name, link } in languagePages" :key="name"><a :href="withBase(link)">{{ name }}<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.75" /></svg></a></li>
      </ul>
    </section>
    <PublishQuestion />
    <WhereItRuns />
    <section id="help" class="o-page o-chapter o-beside first">
      <div>
        <h2 class="o-say">You do not have to build it alone.</h2>
        <a class="o-btn" :href="withBase('/companies')">Start a project</a>
      </div>
      <RowList :rows="help" large />
    </section>
    <section class="o-page o-chapter">
      <h2 class="o-say">Around the framework.</h2>
      <div class="around">
        <div>
          <h3>On the blog</h3>
          <ul class="posts">
            <li v-for="post in posts.slice(0, 3)" :key="post.url"><a :href="withBase(post.url)">{{ post.title }}</a></li>
          </ul>
          <MoreLink link="/blog/" name="All the articles" />
        </div>
        <dl>
          <div v-for="place in around" :key="place.name">
            <dt><a :href="withBase(place.link)">{{ place.name }}</a></dt>
            <dd class="o-text">{{ place.text }}</dd>
          </div>
        </dl>
      </div>
    </section>
    <NextStep title="What will you build first?" text="The documentation takes you from an empty folder to your first API." action="Read the documentation" link="/docs" />
  </div>
</template>

<style scoped>
ul,
dl {
  margin: 0;
  padding: 0;
  list-style: none;
}

/* The five names on one line, as large as a title. */
.languages {
  display: flex;
  justify-content: space-between;
  margin-top: 40px;
  border-block: 1px solid var(--vp-c-divider);
}

.languages a {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 36px 0;
  font-size: var(--t-6);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.languages svg {
  color: var(--vp-c-text-2);
  transition: transform 0.16s ease-out;
}

.languages a:hover svg {
  transform: translateX(3px);
}

.languages a:hover {
  text-decoration: underline;
  text-decoration-color: var(--o-earth);
  text-decoration-thickness: 3px;
  text-underline-offset: 10px;
}

/* The black area just above has its own space. */
.o-chapter.first {
  padding-top: var(--o-space);
}

.first .o-btn {
  margin-top: 24px;
}

.around {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 40px var(--o-gutter);
  margin-top: 40px;
}

.around > div {
  padding-right: clamp(0px, 5vw, 72px);
}

h3 {
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  font-weight: 400;
  letter-spacing: 0;
  line-height: 1.5;
}

.posts li a {
  display: block;
  padding: 16px 0;
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.posts + .more {
  margin-top: 8px;
}

:is(.posts, dt) a:hover {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 6px;
}

dl > div {
  display: grid;
  grid-template-columns: minmax(0, 32fr) minmax(0, 68fr);
  gap: 4px var(--o-gutter);
  align-items: baseline;
  padding: 20px 0;
  border-top: 1px solid var(--vp-c-divider);
}

dl > div:first-child {
  padding-top: 0;
  border: 0;
}

dt {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

dd {
  margin: 0;
}

@media (max-width: 860px) {
  .languages {
    display: block;
    margin-top: 28px;
    border-bottom: 0;
  }

  .languages a {
    justify-content: space-between;
    padding: 14px 0;
    border-bottom: 1px solid var(--vp-c-divider);
    font-size: var(--t-4);
    letter-spacing: -0.028em;
    line-height: 1.3;
  }

  .around {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 28px;
  }

  .around > div {
    padding-right: 0;
  }
}
</style>
