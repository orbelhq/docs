<script setup lang="ts">
import { withBase } from 'vitepress'
import { data as posts } from '../blog.data'
import { languagePages } from '../languages'
import { partner } from '../users'
import BuiltWith from './BuiltWith.vue'
import MoreLink from './MoreLink.vue'
import SiteHero from './SiteHero.vue'

// The home page sells the whole house: each part of Orbel has its place here, its own form, and one link to its page.
// What the framework does inside is for the pages of the languages.
const ways = [
  { need: 'I have an idea to build.', name: 'A free framework, in five languages', link: '#framework' },
  { need: 'I have software to improve.', name: 'A first project with us, open now', link: '#companies' },
  { need: 'I have clients to serve.', name: 'A partner program, open now', link: '#partners' },
  { need: 'I have a team to train.', name: 'Two courses, in preparation', link: '#training' },
]

const promises = ['One part at a time.', 'A price before we start.', 'You work with the people who make Orbel.']
// What Orbel Cloud will carry, under the product of the customer.
const carried = ['Going online', 'Servers', 'Database', 'Updates']
// Each course by its result.
const courses = [
  { result: 'Say exactly what you want.', who: 'For the people who decide. No code.' },
  { result: 'Build it, and put it online.', who: 'For the people who write the code.' },
]

const [latest, ...others] = posts

const evening = ['Someone gives an idea.', 'An AI agent builds it, live.', 'Everyone tries to break it.']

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

    <section class="o-page part">
      <h2 class="o-say">Where are you starting from?</h2>
      <ul class="ways">
        <li v-for="way in ways" :key="way.need">
          <a :href="way.link"><strong>{{ way.need }}</strong><span>{{ way.name }}<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.75" /></svg></span></a>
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
          <p class="o-text">Agencies build with Orbel for their own clients. The first ones are welcome now.</p>
          <a class="o-btn line" :href="withBase('/partners')">Become a partner</a>
        </div>
      </div>
      <ul class="partners">
        <li><strong class="big">{{ partner.name }}</strong><span class="o-text">The team behind Orbel</span></li>
        <li><a :href="withBase('/partners')"><strong class="big next">Your agency</strong></a></li>
      </ul>
    </section>

    <section id="cloud" class="o-night part">
      <div class="o-page halves">
        <div>
          <h2 class="o-say">You will build. We will host.</h2>
          <p class="o-text">You will keep your product, and Orbel Cloud will carry what is under it. It is not open yet: today, Orbel runs on the server you choose.</p>
          <MoreLink link="/cloud" name="See what we are preparing" />
        </div>
        <div class="stack">
          <p>Your product</p>
          <div>
            <h3>Orbel Cloud</h3>
            <ul>
              <li v-for="layer in carried" :key="layer">{{ layer }}</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section id="training" class="o-page part learn">
      <div>
        <h2 class="o-say">One team. Two courses.</h2>
        <p class="o-text">Both are in preparation.</p>
        <MoreLink link="/training" name="See the courses" />
      </div>
      <div v-for="course in courses" :key="course.result" class="course">
        <h3>{{ course.result }}</h3>
        <p class="o-text">{{ course.who }}</p>
      </div>
    </section>

    <section id="blog" class="o-page part">
      <div class="head">
        <h2 class="o-say">From the Orbel blog.</h2>
        <MoreLink link="/blog/" name="Read the blog" />
      </div>
      <div class="blog">
        <a class="latest" :href="withBase(latest.url)">
          <h3>{{ latest.title }}</h3>
          <p class="o-text">{{ latest.excerpt }}</p>
          <time class="o-note" :datetime="latest.date">{{ format(latest.date) }}</time>
        </a>
        <ul>
          <li v-for="post in others" :key="post.url">
            <a :href="withBase(post.url)"><h3>{{ post.title }}</h3><time class="o-note" :datetime="post.date">{{ format(post.date) }}</time></a>
          </li>
        </ul>
      </div>
    </section>

    <section id="events" class="o-page part halves">
      <div>
        <h2 class="o-say">Bring an idea. Watch it get built.</h2>
        <p class="o-text">An evening with Orbel, for people who code and people who do not. The first one could be in your city.</p>
        <a class="o-btn" :href="withBase('/events')">Invite us</a>
      </div>
      <div class="moments">
        <img :src="withBase('/orbi-cheer.svg')" alt="" />
        <ol>
          <li v-for="moment in evening" :key="moment">{{ moment }}</li>
        </ol>
      </div>
    </section>

    <section class="o-page part also">
      <div>
        <h2>You are hiring?</h2>
        <p class="o-text">Reach people who know Orbel. Your offer can be the first.</p>
        <a class="o-btn line" :href="withBase('/jobs')">Publish an offer</a>
      </div>
      <div>
        <h2>You like what we make?</h2>
        <p class="o-text">Help us keep Orbel free, from $5 a month.</p>
        <a class="o-btn line" :href="withBase('/sponsors')">Become a sponsor</a>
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
ol {
  margin: 0;
  padding: 0;
  list-style: none;
}

.part {
  padding-block: calc(var(--o-space) * 0.8);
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

.halves .more {
  margin-top: 12px;
}

/* The product of the customer stands on what Orbel Cloud carries. */
.stack > p {
  padding: 32px 28px;
  border-radius: var(--o-radius) var(--o-radius) 0 0;
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.stack > div {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 12px 28px;
  border: 1px solid var(--vp-c-text-1);
  border-radius: 0 0 var(--o-radius) var(--o-radius);
}

.stack h3 {
  padding: 14px 0;
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.stack li {
  padding: 14px 0;
  border-top: 1px solid var(--vp-c-divider);
  font-size: var(--t-3);
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.stack li:first-child {
  border: 0;
}

.learn {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.learn .o-text {
  margin-top: 16px;
}

.learn .more {
  margin-top: 8px;
}

.course {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 220px;
  padding: 28px;
  border: 1px solid var(--vp-c-text-1);
  border-radius: var(--o-radius);
}

.course h3 {
  max-width: 14ch;
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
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
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 40px var(--o-gutter);
  margin-top: 40px;
  padding-top: 28px;
  border-top: 1px solid var(--vp-c-text-1);
}

.blog h3 {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
  text-wrap: balance;
}

.latest h3 {
  max-width: 18ch;
  font-size: var(--t-5);
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.latest .o-text {
  max-width: 46ch;
  margin-top: 16px;
}

.latest time {
  display: block;
  margin-top: 16px;
}

.blog li a {
  display: block;
  padding: 24px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.blog li:first-child a {
  padding-top: 0;
  border: 0;
}

.blog li:last-child a {
  padding-bottom: 0;
}

.blog li time {
  display: block;
  margin-top: 4px;
}

.blog a:hover h3 {
  color: var(--o-earth);
}

/* The mascot walks on the first line. */
.moments img {
  width: 200px;
  margin: 0 32px -4px auto;
  transform: scaleX(-1);
}

.moments li {
  padding: 24px 0;
  border-top: 1px solid var(--vp-c-text-1);
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.moments li:last-child {
  padding-bottom: 0;
}

.also {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 40px var(--o-gutter);
  padding-top: 0;
}

.also > div {
  padding-top: 28px;
  border-top: 1px solid var(--vp-c-divider);
}

.also h2 {
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.also .o-text {
  margin-top: 8px;
}

.also .o-btn {
  margin-top: 20px;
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
  .learn,
  .blog,
  .also {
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

  .course {
    min-height: 180px;
  }

  .partners {
    margin-top: 40px;
  }

  .moments img {
    width: 150px;
    margin-right: 16px;
  }
}
</style>
