<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'
import { data as posts } from '../blog.data'
import OrbitMark from './OrbitMark.vue'

const copied = ref(false)

const products = [
  { name: 'Framework', tag: 'orbel/framework', text: 'Routing, validation, versions, data, OpenAPI and MCP for PHP.', link: '/php/1.x/installation' },
  { name: 'Capsule', tag: 'orbel/capsule', text: 'Docker for your project: FrankenPHP, Postgres, MySQL and Redis.', link: '/php/1.x/docker' },
  { name: 'Station', tag: 'Desktop app', text: 'Run Orbel projects in one click, with nothing else to install.', link: 'https://github.com/orbelhq/station/releases' },
  { name: 'CLI', tag: 'Global command', text: 'Create projects and keep Orbel up to date, in a static binary.', link: 'https://github.com/orbelhq/cli' },
]

// The framework bento: the wide cell and Validation carry an example, the others a title and a sentence.
const capabilities = [
  { title: 'Routes and versions', text: 'One file per version. Deprecated versions send the Sunset header.', page: 'versioning', size: 'big', detail: ['GET   /v1/users/{id}', 'POST  /v1/users', 'GET   /v2/users/{id}', 'Sunset on v1, Jan 1 2027'] },
  { title: 'Validation', text: 'Rules next to the route. A wrong request gets a 422 with every field in error.', page: 'validation', detail: ['422  price must be a number'] },
  { title: 'Errors', text: 'RFC 9457, the same shape everywhere.', page: 'responses' },
  { title: 'Resources', text: 'resource() gives five endpoints on a model.', page: 'resources' },
  { title: 'Database', text: 'Raw SQL, readonly models, .sql migrations.', page: 'database' },
  { title: 'OpenAPI 3.1', text: 'Built from your routes with orbel openapi.', page: 'openapi' },
  { title: 'Sessions, limits, CORS', text: 'Bearer sessions, RateLimit headers, a PSR-16 cache.', page: 'sessions' },
  { title: 'Command line', text: 'make:*, serve and migrate, all with \u2011\u2011json.', page: 'command-line' },
]

// What an agent does with an Orbel project, in order: each step is one file or command.
const ai = [
  ['AGENTS.md', 'Reads the rules', 'Commands, where code goes, names and limits, in one file.'],
  ['.ai/skills', 'Follows a recipe', 'Endpoint, validation, tests and versions, step by step.'],
  ['orbel mcp', 'Checks the real state', 'Routes, OpenAPI and checks as MCP tools, while it codes.'],
  ['->mcp()', 'Ships your API as tools', 'Exposed on POST /mcp, with the same validation.'],
]

// The satellite of each section mark moves a step round the ring as the page goes down.
const step = (index: number): number => 45 + (index - 1) * 60

const langs = [
  { name: 'PHP', state: 'Available', ok: true, text: 'The framework, its skeleton and Capsule, at version 1.x.', code: 'composer create-project orbel/php', link: '/php/1.x/installation' },
  { name: 'Go', state: 'Available', ok: true, text: 'The core and its skeleton at version 1.x, built on the standard library.', code: 'orbel new my-api --lang=go', link: '/go/1.x/installation' },
  { name: 'Rust', state: 'In design', ok: false, text: 'The same conventions, built on axum, as the orbel crate.', code: 'cargo add orbel' },
]

const planned = ['TypeScript', 'Python', 'Kotlin', 'C#']

function format(date: string): string {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

function href(link: string): string {
  return link.startsWith('http') ? link : withBase(link)
}

async function copyInstall() {
  await navigator.clipboard.writeText('orbel new my-api')
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}
</script>

<template>
  <div class="home">
    <div class="o-frame">
      <section class="o-sec hero">
        <h1>Ship APIs at the speed of thought.</h1>
        <p class="intro">A lightweight, API-first framework. Write a route and its rules: validation, versions, OpenAPI and MCP come with it.</p>
        <div class="ctas">
          <a class="o-btn main" :href="withBase('/php/1.x/installation')">Get started →</a>
          <div class="install">
            <span class="c">$</span> orbel new my-api
            <button :aria-label="copied ? 'Copied' : 'Copy the command'" @click="copyInstall">{{ copied ? '✓' : '⧉' }}</button>
          </div>
        </div>
        <ul class="facts">
          <li>Open source, MIT</li>
          <li>PHP 8.2 and up, Go 1.26 and up</li>
          <li>OpenAPI 3.1 and MCP built in</li>
          <li>Rust next</li>
        </ul>
      </section>

      <section class="prods">
        <a v-for="item in products" :key="item.name" class="prod" :href="href(item.link)">
          <span class="tag">{{ item.tag }}</span>
          <h3>{{ item.name }}</h3>
          <p>{{ item.text }}</p>
          <span class="o-link">Learn more →</span>
        </a>
      </section>

      <section id="framework" class="o-sec">
        <div class="o-label"><OrbitMark class="lm" :angle="step(1)" /><b>01</b> The framework</div>
        <div class="o-sh">
          <div>
            <h2>The parts an API needs, in one small framework.</h2>
            <p>PSR standards, PHP 8.2 and up, worker mode by default, PHPStan at the maximum level in a blocking CI.</p>
          </div>
          <a class="o-link" :href="withBase('/php/1.x/installation')">Read the docs →</a>
        </div>
        <div class="bento">
          <a v-for="cap in capabilities" :key="cap.title" class="cell" :class="cap.size" :href="withBase(`/php/1.x/${cap.page}`)">
            <h3>{{ cap.title }}</h3>
            <p>{{ cap.text }}</p>
            <span v-if="cap.detail" class="ex"><span v-for="line in cap.detail" :key="line">{{ line }}</span></span>
          </a>
        </div>
      </section>
    </div>

    <section class="ai">
      <div class="o-frame dark-frame">
        <div class="o-sec">
          <div class="o-label"><OrbitMark class="lm" :angle="step(2)" /><b>02</b> AI native</div>
          <div class="o-sh">
            <div>
              <h2>Built for the agents that write your code.</h2>
              <p>An agent finds the rules, the recipes and the real state of the application. Your API speaks MCP too.</p>
            </div>
            <a class="o-link" :href="withBase('/php/1.x/ai-agents')">AI guide →</a>
          </div>
          <ol class="loop">
            <li v-for="([code, title, text], index) in ai" :key="code">
              <span class="node" />
              <span class="k">{{ String(index + 1).padStart(2, '0') }}<code>{{ code }}</code></span>
              <h3>{{ title }}</h3>
              <p>{{ text }}</p>
            </li>
          </ol>
          <p class="works">Works with any coding agent that reads AGENTS.md or speaks MCP.</p>
        </div>
      </div>
    </section>

    <div class="o-frame">
      <section class="o-sec">
        <div class="o-label"><OrbitMark class="lm" :angle="step(3)" /><b>03</b> Languages</div>
        <div class="o-sh">
          <div>
            <h2>One approach, every language.</h2>
            <p>The same routes, commands and JSON output in every language. PHP and Go today, then Rust, then TypeScript, Python, Kotlin and C#.</p>
          </div>
        </div>
        <div class="langs">
          <div v-for="lang in langs" :key="lang.name" class="lang" :class="{ off: !lang.ok }">
            <div class="top"><h3>{{ lang.name }}</h3><span class="st"><i class="dot" :class="{ ok: lang.ok }" />{{ lang.state }}</span></div>
            <p>{{ lang.text }}</p>
            <code>{{ lang.code }}</code>
            <a v-if="lang.link" class="o-link" :href="withBase(lang.link)">Read the docs →</a>
          </div>
        </div>
        <div class="planned">
          <span class="pl-title">Planned</span>
          <span v-for="name in planned" :key="name" class="pl"><i class="dot" />{{ name }}</span>
          <span class="pl-note">After a stable 1.0, on the same specification.</span>
        </div>
      </section>

      <section class="o-sec">
        <div class="o-label"><OrbitMark class="lm" :angle="step(4)" /><b>04</b> Blog</div>
        <div class="o-sh">
          <div>
            <h2>From the blog</h2>
            <p>Releases, guides and what we are building next.</p>
          </div>
          <a class="o-link" :href="withBase('/blog/')">All posts →</a>
        </div>
        <div class="posts">
          <a v-for="(post, index) in posts.slice(0, 3)" :key="post.url" class="post" :href="withBase(post.url)">
            <div class="cover" :class="`c${index}`"><img :src="withBase('/mark-dark.svg')" alt="" /></div>
            <p class="meta"><b>{{ post.category }}</b> {{ format(post.date) }}</p>
            <h3>{{ post.title }}</h3>
            <p>{{ post.excerpt }}</p>
          </a>
        </div>
      </section>

      <section class="comm">
        <a href="https://github.com/orbelhq"><span class="o-label"><OrbitMark class="lm" :angle="step(5)" /><b>05</b> Community</span><h3>GitHub</h3><p>Issues and every line of code, under the MIT license.</p></a>
        <a href="https://github.com/orbelhq/php-framework/blob/1.x/CONTRIBUTING.md"><span class="o-label">&nbsp;</span><h3>Contribute</h3><p>One commit per pull request, checks that run like the CI.</p></a>
        <a href="https://github.com/orbelhq/.github/blob/main/CODE_OF_CONDUCT.md"><span class="o-label">&nbsp;</span><h3>Code of conduct</h3><p>How we work together, and how to reach us.</p></a>
      </section>

      <section class="o-sec final">
        <h2>Start your next API in one command.</h2>
        <div class="ctas">
          <a class="o-btn main" :href="withBase('/php/1.x/installation')">Get started →</a>
          <a class="o-btn line" href="https://github.com/orbelhq/php-framework">Star on GitHub</a>
        </div>
      </section>

    </div>
  </div>
</template>

<style scoped>
.home h2 {
  font-size: clamp(30px, 3.6vw, 44px);
}

.home h3 {
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.015em;
  line-height: 1.35;
}

.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-block: clamp(96px, 12vw, 176px);
  text-align: center;
}

.hero h1 {
  max-width: 13ch;
  font-size: clamp(48px, 7.4vw, 96px);
  font-weight: 600;
  letter-spacing: -0.045em;
  line-height: 1.02;
}

.intro {
  max-width: 50ch;
  margin-top: 28px;
  color: var(--vp-c-text-2);
  font-size: clamp(17px, 1.6vw, 20px);
}

.ctas {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 40px;
}

.facts {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 28px;
  margin: 48px 0 0;
  padding: 0;
  list-style: none;
  color: var(--vp-c-text-3);
  font-size: 14px;
}

.facts li {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.facts li::before {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: currentColor;
  content: '';
}

.install {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 44px;
  padding: 0 4px 0 14px;
  border-radius: 8px;
  background: var(--vp-c-bg-elv);
  box-shadow: inset 0 0 0 1px var(--vp-c-divider);
  font: 13.5px var(--vp-font-family-mono);
}

.install .c {
  color: var(--vp-c-text-3);
}

.install button {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  color: var(--vp-c-text-3);
}

.lm {
  width: 16px;
  height: 16px;
  color: var(--vp-c-text-1);
}

.o-label b {
  color: var(--vp-c-text-1);
}

.planned {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 28px;
  margin-top: 20px;
  padding: 20px 28px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 12px;
  color: var(--vp-c-text-2);
}

.pl-title {
  color: var(--vp-c-text-3);
  font: 500 13px var(--vp-font-family-mono);
}

.pl {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--vp-c-text-1);
  font-weight: 500;
}

.pl-note {
  margin-left: auto;
  color: var(--vp-c-text-3);
  font-size: 13.5px;
}

.prods {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-bottom: 1px solid var(--vp-c-divider);
}

.prod {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 32px clamp(20px, 2.4vw, 32px) 36px;
  border-right: 1px solid var(--vp-c-divider);
  transition: background 0.15s;
}

.prod:last-child {
  border-right: 0;
}

/* The outer cells line up their text with the content edge of the page. */
.prod:first-child,
.comm a:first-child {
  padding-left: var(--o-edge);
}

.prod:last-child,
.comm a:last-child {
  padding-right: var(--o-edge);
}

.prod:hover {
  background: var(--vp-c-bg-elv);
}

.tag {
  color: var(--vp-c-text-3);
  font: 500 12px var(--vp-font-family-mono);
}

.prod h3 {
  font-size: 20px;
}

.prod p {
  color: var(--vp-c-text-2);
  font-size: 14.5px;
}

.prod .o-link {
  margin-top: auto;
  padding-top: 8px;
}

.bento {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.cell {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 28px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  transition: background 0.15s, border-color 0.15s;
}

.cell:hover {
  border-color: var(--vp-c-text-3);
  background: var(--vp-c-bg-elv);
}

.cell p {
  color: var(--vp-c-text-2);
  font-size: 14.5px;
}

.ex {
  display: grid;
  gap: 4px;
  margin-top: 12px;
  color: var(--vp-c-text-1);
  font: 13px/1.6 var(--vp-font-family-mono);
  white-space: pre;
}

/* The wide cell puts its text on the left and the routes it describes on the right. */
.cell.big {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-rows: auto 1fr;
  grid-column: span 2;
  align-content: start;
  align-items: start;
  gap: 8px 40px;
}

.cell.big h3 {
  grid-area: 1 / 1;
}

.cell.big p {
  grid-area: 2 / 1;
}

.cell.big .ex {
  grid-row: 1 / span 2;
  grid-column: 2;
  margin: 0;
  padding-left: 32px;
  border-left: 1px solid var(--vp-c-divider);
}

.cell.big .ex span:last-child {
  margin-top: 8px;
  color: var(--vp-c-text-3);
}

.ai .lm {
  color: var(--o-cream);
}

.ai {
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--o-deep);
  color: var(--o-cream);
}

.dark-frame {
  border-color: #262a35;
}

.dark-frame .o-sec {
  border: 0;
}

.ai .o-label {
  color: #7d8190;
}

.ai .o-label b {
  color: var(--o-cream);
}

.ai .o-sh p {
  color: #a5a9b4;
}

.ai .o-link {
  color: var(--o-cream);
}

/* The agent loop: four steps on one line, like the path of an orbit. */
.loop {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
}

.loop li {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 36px 32px 0 0;
  border-top: 1px solid #2a2e3a;
}

.node {
  position: absolute;
  top: -6px;
  left: 0;
  width: 11px;
  height: 11px;
  border: 1.5px solid var(--o-cream);
  border-radius: 50%;
  background: var(--o-deep);
}

.loop li:last-child .node {
  border-color: var(--o-flare);
  background: var(--o-flare);
}

.loop .k {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #7d8190;
  font: 500 13px var(--vp-font-family-mono);
}

.loop code {
  color: var(--o-cream);
  font-size: 13px;
}

.loop h3 {
  margin-top: 8px;
  font-size: 20px;
}

.loop p {
  color: #a5a9b4;
  font-size: 14.5px;
}

.works {
  margin-top: clamp(48px, 6vw, 72px);
  padding-top: 24px;
  border-top: 1px solid #262a35;
  color: #7d8190;
  font-size: 14px;
}

.langs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.lang {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 28px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-elv);
}

.lang.off {
  border-style: dashed;
  background: none;
}

.lang .top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.lang h3 {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.03em;
}

.lang p {
  color: var(--vp-c-text-2);
}

.st {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--vp-c-text-2);
  font-size: 13.5px;
}

.dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #c4c4c8;
}

.dot.ok {
  background: var(--o-ion);
}

.lang code {
  margin-top: auto;
  padding-top: 8px;
  color: var(--vp-c-text-2);
  font-size: 12.5px;
}

.posts {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr;
  gap: 20px;
}

.post {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cover {
  display: grid;
  place-items: center;
  aspect-ratio: 16 / 10;
  border-radius: 12px;
  background: var(--o-deep);
}

.cover.c1 {
  background: var(--o-flare);
}

.cover.c2 {
  background: #1a1d26;
}

.cover img {
  width: 30%;
}

.meta {
  display: flex;
  gap: 10px;
  color: var(--vp-c-text-3);
  font: 500 12.5px var(--vp-font-family-mono);
}

.meta b {
  color: var(--vp-c-brand-1);
  font-weight: 500;
}

.post:first-child h3 {
  font-size: 24px;
  letter-spacing: -0.025em;
}

.post p:last-child {
  color: var(--vp-c-text-2);
  font-size: 14.5px;
}

.post:hover h3 {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
}

.comm {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-bottom: 1px solid var(--vp-c-divider);
}

.comm a {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 32px clamp(20px, 2.4vw, 32px);
  border-right: 1px solid var(--vp-c-divider);
}

.comm a:last-child {
  border-right: 0;
}

.comm a:hover {
  background: var(--vp-c-bg-elv);
}

.comm .o-label {
  margin: 0;
}

.comm p {
  color: var(--vp-c-text-2);
  font-size: 14.5px;
}

.final {
  display: grid;
  border-bottom: 0;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 32px;
  align-items: center;
}

.final h2 {
  max-width: 16ch;
  font-size: clamp(34px, 4.4vw, 56px);
  letter-spacing: -0.045em;
}

.final .ctas {
  margin: 0;
}

@media (max-width: 1000px) {
  .prods {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .prod:nth-child(2) {
    border-right: 0;
  }

  .prod:nth-child(odd) {
    padding-left: var(--o-edge);
  }

  .prod:nth-child(even) {
    padding-right: var(--o-edge);
  }

  .prod:nth-child(-n + 2) {
    border-bottom: 1px solid var(--vp-c-divider);
  }

  .loop {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 48px;
  }
}

@media (max-width: 960px) {
  .bento {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .cell.big h3,
  .cell.big p,
  .cell.big .ex {
    grid-area: auto;
  }

  .cell.big .ex {
    grid-column: 1;
    grid-row: auto;
    padding: 0;
    border: 0;
  }

  .cell.big {
    grid-template-columns: minmax(0, 1fr);
  }

  .cell:last-child {
    grid-column: span 2;
  }

  .posts {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }

  .post:first-child {
    grid-column: 1 / -1;
  }
}

@media (max-width: 800px) {
  .langs,
  .comm,
  .final {
    grid-template-columns: minmax(0, 1fr);
  }

  .comm a {
    padding-inline: var(--o-edge);
    border-right: 0;
    border-bottom: 1px solid var(--vp-c-divider);
  }
}

@media (max-width: 560px) {
  .prods,
  .posts,
  .bento {
    grid-template-columns: minmax(0, 1fr);
  }

  .cell.big,
  .cell:last-child {
    grid-column: auto;
  }

  .loop {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 0;
    padding-left: 6px;
  }

  .loop li {
    padding: 0 0 40px 32px;
    border-top: 0;
    border-left: 1px solid #2a2e3a;
  }

  .loop li:last-child {
    padding-bottom: 0;
  }

  .node {
    top: 2px;
    left: -6px;
  }

  .prod {
    padding-inline: var(--o-edge) !important;
    border-right: 0;
    border-bottom: 1px solid var(--vp-c-divider);
  }
}
</style>
