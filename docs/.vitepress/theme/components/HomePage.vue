<script setup lang="ts">
import { withBase } from 'vitepress'
import { data as posts } from '../blog.data'
import { languagePages } from '../languages'
import { levels } from '../sponsors'
import { partner } from '../users'
import BuiltWith from './BuiltWith.vue'
import MoreLink from './MoreLink.vue'
import OpenQuestions from './OpenQuestions.vue'
import SiteHero from './SiteHero.vue'

// The home page sells the whole house: each part of Orbel has its place here, its own form, and one link to its page.
// What the framework does inside is for the pages of the languages.
const ways = [
  { need: 'I have an idea to build.', name: 'A free framework, in five languages', link: '#framework' },
  { need: 'I have software to improve.', name: 'A first project with us, open now', link: '#companies' },
  { need: 'I have clients to serve.', name: 'A partner program, open now', link: '#partners' },
  { need: 'I have a team to train.', name: 'Two courses, in preparation', link: '#training' },
]

const steps = [
  { name: 'You write.', text: 'What goes wrong today, in your words.' },
  { name: 'We choose one part.', text: 'What works stays in place.' },
  { name: 'You know the price.', text: 'Before we begin.' },
  { name: 'We build it with you.', text: 'The code is yours, and your team knows how to go on.' },
]
// What Orbel Cloud will carry, under the product of the customer.
const carried = ['Going online', 'Servers', 'Database', 'Updates']
// Each course by its result.
const courses = [
  { result: 'Say exactly what you want.', who: 'For the people who decide. No code.' },
  { result: 'Build it, and put it online.', who: 'For the people who write the code.' },
]

const [latest, ...others] = posts

// What an offer will say. No offer exists yet: when one arrives, it takes the place of this example.
const offer = [
  { name: 'The first months', text: 'Build the API of a booking app' },
  { name: 'The team', text: 'Two developers and a product lead' },
  { name: 'The place', text: 'From home, or at the office' },
  { name: 'The pay', text: 'A monthly range, in figures' },
]

const questions = [
  { ask: 'What does it cost?', answer: 'The framework is free. For a project with us, you know the price before we begin.' },
  { ask: 'Do we need to know how to code?', answer: 'Not to work with us: you say what you need, in your words. To build alone, you or your AI agent will write code in one of the five languages.' },
  { ask: 'Is Orbel ready?', answer: 'The first official version is not out yet. The documentation is open, and the first projects begin small.' },
  { ask: 'Can we leave one day?', answer: 'Yes. The code is yours, and the license lets any developer go on with it.' },
]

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

    <section class="o-page part">
      <h2 class="statement">An AI agent writes fast. <span>Orbel keeps its work in order, so your product can grow, and the next developer can take over.</span></h2>
    </section>

    <section id="companies" class="o-page part">
      <div class="o-title">
        <h2 class="o-say">Improve your software without starting over.</h2>
        <div>
          <p class="o-text">You work with the people who make Orbel, and you stop after the first part if you want.</p>
          <a class="o-btn" :href="withBase('/companies')">Start a project</a>
          <p class="open">Open now to a few companies</p>
        </div>
      </div>
      <ol class="stairs">
        <li v-for="step in steps" :key="step.name">
          <h3>{{ step.name }}</h3>
          <p class="o-text">{{ step.text }}</p>
        </li>
      </ol>
    </section>

    <section id="partners" class="o-page part">
      <div class="o-title">
        <h2 class="o-say">Build with Orbel for your clients.</h2>
        <div>
          <p class="o-text">You run an agency? We help your team with its first project, and your clients stay yours. We are welcoming the first partners now.</p>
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

    <OpenQuestions class="asks" look="grid" title="Before you choose Orbel." :questions="questions" />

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

    <section id="jobs" class="o-page part halves">
      <div class="pile">
        <p>Technical lead <span>Example</span></p>
        <p>Product owner <span>Example</span></p>
        <article>
          <p class="example">Example of an offer</p>
          <h3>Backend developer, Go</h3>
          <dl>
            <div v-for="line in offer" :key="line.name"><dt>{{ line.name }}</dt><dd>{{ line.text }}</dd></div>
          </dl>
        </article>
      </div>
      <div>
        <h2 class="o-say">Hire someone to build with Orbel.</h2>
        <p class="o-text">Tell us who you need. Publishing will be free, and we will read each offer before it goes online.</p>
        <a class="o-btn" :href="withBase('/jobs')">Publish the first offer</a>
        <p class="o-text">You are looking for a job? The offers will be here. Until the first one, <a :href="withBase('/docs')">learn Orbel for free</a>.</p>
      </div>
    </section>

    <section id="sponsors" class="o-page part">
      <div class="o-title">
        <h2 class="o-say">Keep Orbel free for everyone.</h2>
        <div>
          <p class="o-text">Sponsors give us time to write the framework and its documentation. It is optional: every feature stays free for everyone.</p>
          <a class="o-btn line" :href="withBase('/sponsors')">Become a sponsor</a>
        </div>
      </div>
      <ul class="amounts">
        <li v-for="level in levels" :key="level.name">
          <p><strong>{{ level.amount }}</strong> a month</p>
          <h3>{{ level.name }}</h3>
          <p class="o-text">{{ level.text.replace('this page', 'our sponsors page') }}</p>
        </li>
      </ul>
    </section>

    <section class="o-night part end">
      <div class="o-page">
        <div>
          <h2>Tell us what you need.</h2>
          <p class="o-text">Two sentences are enough. If Orbel is the wrong choice, we will say so.</p>
        </div>
        <p class="buttons"><a class="o-btn" :href="withBase('/companies')">Start a project with us</a><a class="o-btn line" :href="withBase('/docs')">Start building</a></p>
      </div>
    </section>
  </div>
</template>

<style scoped>
ul,
ol,
dl {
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

/* One sentence in two tones. */
.statement {
  max-width: 24em;
  font-size: var(--t-6);
  letter-spacing: -0.03em;
  line-height: 1.2;
  text-wrap: balance;
}

.statement span {
  color: var(--vp-c-text-2);
}

/* Each step stands lower than the one before. */
.stairs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  column-gap: var(--o-gutter);
  margin-top: 56px;
}

.stairs li {
  position: relative;
  padding-top: 20px;
}

.stairs li::before {
  position: absolute;
  top: 0;
  left: 0;
  height: 1px;
  background: var(--vp-c-text-1);
  content: '';
}

.stairs li:nth-child(1)::before {
  width: calc(400% + 3 * var(--o-gutter));
}

.stairs li:nth-child(2) {
  margin-top: 72px;
}

.stairs li:nth-child(2)::before {
  width: calc(300% + 2 * var(--o-gutter));
}

.stairs li:nth-child(3) {
  margin-top: 144px;
}

.stairs li:nth-child(3)::before {
  width: calc(200% + 1 * var(--o-gutter));
}

.stairs li:nth-child(4) {
  margin-top: 216px;
}

.stairs li:nth-child(4)::before {
  width: 100%;
}

.stairs h3,
.pile h3,
.amounts h3 {
  font-weight: 500;
}

.stairs h3 {
  font-size: var(--t-4);
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.stairs .o-text {
  margin-top: 4px;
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

/* The offer on top, and two more under it. */
.pile > p {
  display: flex;
  justify-content: space-between;
  height: 60px;
  padding: 16px 28px;
  border: 1px solid var(--vp-c-text-1);
  border-bottom: 0;
  border-radius: var(--o-radius) var(--o-radius) 0 0;
  color: var(--vp-c-text-2);
  font-size: var(--t-3);
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.pile > p:first-child {
  margin-inline: 40px;
}

.pile > p:nth-child(2) {
  margin-inline: 20px;
}

.pile > p span {
  font-size: var(--t-1);
  letter-spacing: 0;
}

.pile article {
  padding: 28px;
  border: 1px solid var(--vp-c-text-1);
  border-radius: var(--o-radius);
}

.example {
  color: var(--o-earth);
  font-size: var(--t-1);
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.5;
}

.pile h3 {
  margin-top: 8px;
  font-size: var(--t-5);
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.pile dl {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin-top: 32px;
}

.pile dt {
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

.pile dd {
  margin: 0;
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

.halves .o-btn + .o-text {
  margin-top: 40px;
}

.halves .o-text a {
  color: var(--vp-c-text-1);
  text-decoration: underline;
  text-decoration-color: var(--o-control);
  text-underline-offset: 4px;
}

/* The amounts grow on one line. */
.amounts {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0 var(--o-gutter);
  margin-top: 56px;
}

.amounts li {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
}

.amounts li > p:first-child {
  align-self: baseline;
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1;
}

.amounts strong {
  color: var(--vp-c-text-1);
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.045em;
}

.amounts li:nth-child(2) strong {
  font-size: var(--t-6);
}

.amounts li:nth-child(3) strong {
  font-size: max(2.25rem, var(--o-display) * 0.5);
}

.amounts li:nth-child(4) strong {
  font-size: max(3rem, var(--o-display) * 0.7);
}

.amounts h3 {
  margin-top: 16px;
  font-size: var(--t-3);
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.amounts .o-text {
  max-width: 26ch;
  margin-top: 4px;
}

.asks {
  padding-block: calc(var(--o-space) * 0.8);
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

.end .o-text {
  max-width: 46ch;
  margin-top: 12px;
}

.end .buttons {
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
  .pile dl {
    grid-template-columns: minmax(0, 1fr);
  }

  .free {
    text-align: left;
  }

  .stairs {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
    margin-top: 40px;
  }

  .stairs li:nth-child(n) {
    margin-top: 0;
    padding-top: 16px;
  }

  .stairs li:nth-child(n)::before {
    width: 100%;
  }

  .stairs li:nth-child(2) {
    margin-left: 24px;
  }

  .stairs li:nth-child(3) {
    margin-left: 48px;
  }

  .stairs li:nth-child(4) {
    margin-left: 72px;
  }

  .pile {
    order: 1;
  }

  .pile dl {
    gap: 16px;
  }

  .amounts {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
    margin-top: 40px;
  }

  .amounts li {
    display: block;
    grid-row: auto;
  }

  .amounts .o-text {
    max-width: 46ch;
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
