<script setup lang="ts">
import { withBase } from 'vitepress'
import { data as posts } from '../blog.data'
import { languagePages } from '../languages'
import { partner } from '../users'
import BuiltWith from './BuiltWith.vue'
import JumpBar from './JumpBar.vue'
import MoreLink from './MoreLink.vue'
import SiteHero from './SiteHero.vue'

// The home page sells the whole house: each part of Orbel has its place here, its own form, and one link to its page.
// What the framework does inside is for the pages of the languages.
const ways = [
  { need: 'I have an idea to build.', name: 'The framework', link: '#framework' },
  { need: 'I have software to improve.', name: 'A project with us', link: '/companies' },
  { need: 'I have a team to train.', name: 'Training', link: '/training' },
  { need: 'I have clients to serve.', name: 'Partners', link: '/partners' },
]

const places = [
  { id: 'framework', name: 'Framework' },
  { id: 'companies', name: 'Companies' },
  { id: 'partners', name: 'Partners' },
  { id: 'cloud', name: 'Cloud' },
  { id: 'training', name: 'Training' },
  { id: 'blog', name: 'Blog' },
  { id: 'community', name: 'Community' },
]

const promises = ['One part at a time.', 'A price before we start.', 'You work with the people who make Orbel.']
const hosting = [
  { name: 'Going online', text: 'We will put your project online for you.' },
  { name: 'Servers', text: 'You will have none to look after.' },
  { name: 'Database', text: 'It will come with your project.' },
  { name: 'Changes', text: 'You will try each one before your customers see it.' },
]
const courses = [
  { word: 'Decide', text: 'For the people who choose what to build. No code.' },
  { word: 'Code', text: 'For the people who write it, with Orbel.' },
]

const [first, ...others] = posts

function format(date: string): string {
  return new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <div>
    <SiteHero shape="quarter" :title="['Easy to build.', 'Hard to break.']" lead="The open source framework for production APIs, and the people who help you build with it.">
      <a class="o-btn" :href="withBase('/docs')">Start building</a>
      <a class="o-btn line" :href="withBase('/companies')">Start a project with us</a>
    </SiteHero>
    <BuiltWith />
    <JumpBar :places="places" />

    <section class="o-page part">
      <h2 class="o-say">Where are you starting from?</h2>
      <ul class="ways">
        <li v-for="way in ways" :key="way.need">
          <a :href="withBase(way.link)"><strong>{{ way.need }}</strong><span>{{ way.name }}<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.75" /></svg></span></a>
        </li>
      </ul>
    </section>

    <section id="framework" class="o-page part halves">
      <div>
        <h2 class="o-say">Start in a language your team knows.</h2>
        <p class="o-text">Orbel gives your product a solid base from the first day. It is open source, and the code you write stays yours.</p>
        <p class="languages"><a v-for="{ name, link } in languagePages" :key="name" :href="withBase(link)">{{ name }}</a></p>
        <a class="o-btn" :href="withBase('/docs')">Read the documentation</a>
      </div>
      <p class="free" aria-hidden="true">Free</p>
    </section>

    <section id="companies" class="o-page part halves">
      <div>
        <h2 class="o-say">Improve your software without starting over.</h2>
        <p class="o-text">What works stays in place. We build the first part with you, and your team learns Orbel along the way.</p>
        <a class="o-btn" :href="withBase('/companies')">Start a project</a>
        <p class="open">Open now to a few companies</p>
      </div>
      <ul class="promises">
        <li v-for="promise in promises" :key="promise">{{ promise }}</li>
      </ul>
    </section>

    <section id="partners" class="o-page part">
      <div class="o-title">
        <h2 class="o-say">Find a team that builds with Orbel.</h2>
        <div>
          <p class="o-text">You run an agency? We welcome the first partners now, and your name can join this list.</p>
          <a class="o-btn line" :href="withBase('/partners')">Become a partner</a>
        </div>
      </div>
      <ul class="partners">
        <li><strong class="big">{{ partner.name }}</strong><span class="o-text">The team behind Orbel</span></li>
        <li><a :href="withBase('/partners')"><strong class="big next">Your agency</strong><span class="o-text">The next name could be yours</span></a></li>
      </ul>
    </section>

    <section id="cloud" class="o-night part">
      <div class="o-page">
        <div class="o-title">
          <h2 class="o-say">You will build. We will host.</h2>
          <div>
            <p class="o-text">Orbel Cloud is not open yet. Today, Orbel runs on the server you choose.</p>
            <MoreLink link="/cloud" name="See what we are preparing" />
          </div>
        </div>
        <ul class="hosting">
          <li v-for="work in hosting" :key="work.name"><h3>{{ work.name }}</h3><p class="o-text">{{ work.text }}</p></li>
        </ul>
      </div>
    </section>

    <section id="training" class="o-page part">
      <div class="o-title">
        <h2 class="o-say">Your team will learn to build with Orbel.</h2>
        <div>
          <p class="o-text">Two courses are in preparation, one for each side of the table. They are not open yet.</p>
          <MoreLink link="/training" name="See the two courses" />
        </div>
      </div>
      <ul class="courses">
        <li v-for="course in courses" :key="course.word">
          <h3>{{ course.word }}</h3>
          <p class="o-text">{{ course.text }}</p>
        </li>
      </ul>
    </section>

    <section id="blog" class="o-page part">
      <div class="head">
        <h2 class="o-say">From the Orbel blog.</h2>
        <MoreLink link="/blog/" name="Read the blog" />
      </div>
      <div class="blog">
        <a class="first o-night" :href="withBase(first.url)">
          <h3>{{ first.title }}</h3>
          <p class="o-text">{{ first.excerpt }}</p>
          <time class="o-note" :datetime="first.date">{{ format(first.date) }}</time>
        </a>
        <ul>
          <li v-for="post in others" :key="post.url">
            <a :href="withBase(post.url)"><h3>{{ post.title }}</h3><p class="o-text">{{ post.excerpt }}</p><time class="o-note" :datetime="post.date">{{ format(post.date) }}</time></a>
          </li>
        </ul>
      </div>
    </section>

    <section id="community" class="o-page part halves">
      <img class="orbi" :src="withBase('/orbi-cheer.svg')" alt="" />
      <div>
        <h2 class="o-say">Bring an idea. Watch it get built.</h2>
        <p class="o-text">Invite us to your city. An AI agent will build an idea from the room, live, with Orbel.</p>
        <a class="o-btn line" :href="withBase('/events')">Invite us</a>
        <dl>
          <div><dt><a :href="withBase('/jobs')">Jobs</a></dt><dd class="o-text">You are hiring? Your offer can be the first.</dd></div>
          <div><dt><a :href="withBase('/sponsors')">Sponsors</a></dt><dd class="o-text">Help Orbel stay free, from $5 a month.</dd></div>
        </dl>
      </div>
    </section>

    <section class="o-night part end">
      <div class="o-page">
        <h2>What do you need to build?</h2>
        <p><a class="o-btn" :href="withBase('/docs')">Start building</a><a class="o-btn line" :href="withBase('/companies')">Start a project with us</a></p>
      </div>
    </section>
  </div>
</template>

<style scoped>
ul,
dl {
  margin: 0;
  padding: 0;
  list-style: none;
}

.part {
  padding-block: var(--o-space);
  scroll-margin-top: 58px;
}

.halves {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 40px var(--o-gutter);
  align-items: center;
}

.part .o-say {
  max-width: 20ch;
}

.halves .o-text {
  max-width: 46ch;
  margin-top: 16px;
}

.part .o-btn {
  margin-top: 28px;
}

.o-title .o-btn {
  margin-top: 20px;
}

.o-title .more {
  margin-top: 8px;
}

/* Words as large as a drawing. */
.big,
.free {
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1.05;
}

.big {
  display: block;
  font-size: var(--o-display);
}

.next {
  color: var(--vp-c-text-2);
}

.ways {
  margin-top: 28px;
}

.ways a {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: center;
  gap: 4px var(--o-gutter);
  padding: 24px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.ways strong {
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.ways span {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

.ways svg {
  transition: transform 0.16s ease-out;
}

.ways a:hover {
  color: var(--o-earth);
}

.ways a:hover svg {
  transform: translateX(4px);
}

.languages {
  display: flex;
  flex-wrap: wrap;
  gap: 0 24px;
  margin-top: 16px;
}

.languages a {
  padding: 10px 0;
  font-size: var(--t-2);
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.5;
  text-decoration: underline;
  text-decoration-color: var(--o-control);
  text-underline-offset: 4px;
}

.languages a:hover {
  text-decoration-color: var(--o-earth);
}

.free {
  font-size: clamp(144px, 22vw, 320px);
  margin-right: 0.03em;
  letter-spacing: -0.06em;
  line-height: 0.85;
  text-align: right;
}

.open {
  margin-top: 16px;
  color: var(--o-leaf);
  font-size: var(--t-1);
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.5;
}

.promises li {
  padding: 28px 0;
  border-top: 1px solid var(--vp-c-text-1);
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.promises li:last-child {
  padding-bottom: 0;
}

.hosting,
.courses {
  display: grid;
  gap: 0 var(--o-gutter);
  margin-top: 56px;
}

.hosting {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.courses {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.hosting li,
.courses li {
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-text-1);
}

.hosting h3,
.courses h3 {
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.hosting .o-text,
.courses .o-text {
  margin-top: 8px;
}

.partners {
  margin-top: 56px;
}

.partners li {
  border-top: 1px solid var(--vp-c-divider);
}

.partners li,
.partners a {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 24px;
}

.partners a {
  width: 100%;
}

.partners li:not(:has(a)),
.partners a {
  padding: 28px 0;
}

.partners li:last-child a {
  padding-bottom: 0;
}

.partners a:hover .next {
  color: var(--vp-c-text-1);
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 24px;
}

.blog {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 40px var(--o-gutter);
  margin-top: 40px;
}

.first {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 380px;
  padding: clamp(24px, 3vw, 40px);
  border-radius: var(--o-radius);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}

.blog h3 {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
  text-wrap: balance;
}

.blog .first h3 {
  max-width: 18ch;
  font-size: var(--t-5);
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.blog .o-text {
  max-width: 56ch;
  margin-top: 8px;
}

.blog time {
  display: block;
  margin-top: 12px;
}

.blog li a {
  display: block;
  padding: 28px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.blog li:first-child a {
  padding-top: 0;
  border: 0;
}

.blog a:hover h3 {
  text-decoration: underline;
  text-decoration-color: var(--o-earth);
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
}

.orbi {
  width: min(100%, 480px);
}

dl {
  margin-top: 48px;
}

dl > div {
  display: grid;
  grid-template-columns: 6.5rem minmax(0, 1fr);
  gap: 4px 24px;
  align-items: baseline;
  padding: 18px 0;
  border-top: 1px solid var(--vp-c-divider);
}

dl > div:last-child {
  padding-bottom: 0;
}

dt a {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
  text-decoration: underline;
  text-decoration-color: var(--o-control);
  text-decoration-thickness: 1px;
  text-underline-offset: 5px;
}

dl dd.o-text {
  margin: 0;
}

.end {
  border-bottom: 1px solid var(--vp-c-divider);
}

.end .o-page {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 28px var(--o-gutter);
}

.end h2 {
  font-size: var(--t-6);
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.end p {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.end .o-btn {
  margin: 0;
}

@media (max-width: 860px) {
  .halves,
  .blog {
    grid-template-columns: minmax(0, 1fr);
  }

  .free {
    text-align: left;
  }

  .promises li {
    padding: 20px 0;
  }

  .ways a {
    grid-template-columns: minmax(0, 1fr);
  }

  .ways span {
    justify-content: flex-start;
  }

  .hosting,
  .courses {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
    margin-top: 40px;
  }

  .partners {
    margin-top: 40px;
  }

  .orbi {
    order: 1;
    width: 220px;
  }
}
</style>
