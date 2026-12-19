<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'
import { data as posts } from '../blog.data'

interface Sample {
  request: string
  status: string
  lines: string
}

// The hero editor: each tab is real code of an Orbel project and what the API answers.
const samples: Record<string, Sample> = {
  'routes/v1.php': {
    request: 'GET /v1/products/42',
    status: '200 OK',
    lines: `<span class="k">return static function</span> (<span class="f">Router</span> $router): <span class="k">void</span> {
    $router-&gt;<span class="f">get</span>(<span class="s">'/products/{id}'</span>, [ProductController::<span class="k">class</span>, <span class="s">'show'</span>])
        -&gt;<span class="f">mcp</span>();

    $router-&gt;<span class="f">post</span>(<span class="s">'/products'</span>, [ProductController::<span class="k">class</span>, <span class="s">'store'</span>])
        -&gt;<span class="f">rules</span>([<span class="s">'name'</span> =&gt; <span class="s">'required'</span>, <span class="s">'price'</span> =&gt; <span class="s">'numeric'</span>]);

    $router-&gt;<span class="f">resource</span>(<span class="s">'/orders'</span>, Order::<span class="k">class</span>);
};`,
  },
  'ProductController.php': {
    request: 'GET /v1/products/42',
    status: '200 OK',
    lines: `<span class="k">final readonly class</span> <span class="f">ProductController</span>
{
    <span class="k">public function</span> <span class="f">show</span>(<span class="k">int</span> $id): <span class="f">ProductResource</span>
    {
        <span class="k">return new</span> <span class="f">ProductResource</span>($this-&gt;products-&gt;<span class="f">find</span>($id));
    }
}`,
  },
  Response: {
    request: 'GET /v1/products/42',
    status: '200 OK',
    lines: `{
  <span class="s">"data"</span>: {
    <span class="s">"id"</span>: 42,
    <span class="s">"name"</span>: <span class="s">"Lamp"</span>,
    <span class="s">"price"</span>: 39.9
  }
}`,
  },
  'Error 422': {
    request: 'POST /v1/products',
    status: '422',
    lines: `{
  <span class="s">"title"</span>: <span class="s">"The request is not valid"</span>,
  <span class="s">"status"</span>: 422,
  <span class="s">"errors"</span>: { <span class="s">"price"</span>: [<span class="s">"The price must be a number."</span>] }
}`,
  },
}
const tab = ref('routes/v1.php')
const copied = ref(false)

const products = [
  { name: 'Framework', tag: 'orbel/framework', text: 'Routing, validation, versions, data, OpenAPI and MCP for PHP.', link: '/php/0.x/installation', preview: `<span class="k">$router</span>-&gt;get('/products')\n    -&gt;rules([...])\n    -&gt;mcp();` },
  { name: 'Capsule', tag: 'orbel/capsule', text: 'Docker for your project: FrankenPHP, Postgres, MySQL and Redis.', link: '/php/0.x/docker', preview: `$ orbel capsule:install\n  --with=postgres,redis\n<span class="s">✓ compose.yaml written</span>` },
  { name: 'Station', tag: 'Desktop app', text: 'Run Orbel projects in one click, with nothing else to install.', link: 'https://github.com/orbelhq/station/releases', preview: `<span class="s">●</span> shop-api     :8000\n<span class="s">●</span> billing      :8001\n<span class="c">○ crm          stopped</span>` },
  { name: 'CLI', tag: 'Global command', text: 'Create projects and keep Orbel up to date, in a static binary.', link: 'https://github.com/orbelhq/cli', preview: `$ brew install orbelhq/tap/orbel\n$ orbel new my-api\n<span class="s">✓ project ready</span>` },
]

const capabilities = [
  ['Routes and versions', 'One file per version, routes/v1.php. Deprecated versions send the Sunset header.', 'versioning'],
  ['Validation', 'Rules next to the route. A wrong request gets a 422 with every field in error.', 'validation'],
  ['Errors', 'Every error follows RFC 9457, the same shape everywhere.', 'responses'],
  ['Resources in one line', 'resource() gives five endpoints on a model, stored in JSON.', 'resources'],
  ['Database', 'Raw SQL, readonly models and .sql migrations.', 'database'],
  ['OpenAPI 3.1', 'Built from your routes and rules with orbel openapi.', 'openapi'],
  ['Sessions, limits, CORS', 'Opaque Bearer sessions, RateLimit headers and a PSR-16 cache.', 'sessions'],
  ['Command line', 'orbel make:*, serve, migrate, all with --json.', 'command-line'],
]

const ai = [
  ['AGENTS.md', 'One source of rules', 'Commands, where code goes, names and limits.'],
  ['.ai/skills', 'Recipes', 'Endpoint, validation, tests and versions, step by step.'],
  ['orbel mcp', 'Development server', 'Routes, OpenAPI and checks as MCP tools.'],
  ['->mcp()', 'Your API as tools', 'Exposed on POST /mcp, with the same validation.'],
]

const releases = [
  ['0.1', 'Done', 'Routing, versions, validation, errors, check'],
  ['0.2', 'Done', 'Resources, database, cache, sessions, OpenAPI'],
  ['0.3', 'Current', 'MCP server, API as MCP tools, make commands'],
  ['0.4', 'Next', 'Cookie sessions, version commands, SQL resources'],
  ['1.0', 'Stable', 'One major a year, Go and Rust on the same spec'],
]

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
        <div>
          <h1>Ship APIs at the speed of thought.</h1>
          <div class="intro">
            <p><b>Orbel</b> is a lightweight, API-first framework. Write a route and its rules: validation, versions, OpenAPI and MCP come with it.</p>
            <p>Around it, <b>Capsule</b> runs your project in Docker, <b>Station</b> runs them in one click and the <b>CLI</b> creates and updates them.</p>
          </div>
          <div class="ctas">
            <a class="o-btn main" :href="withBase('/php/0.x/installation')">Get started →</a>
            <div class="install">
              <span class="c">$</span> orbel new my-api
              <button :aria-label="copied ? 'Copied' : 'Copy the command'" @click="copyInstall">{{ copied ? '✓' : '⧉' }}</button>
            </div>
          </div>
        </div>
        <div class="win">
          <div class="tabs" role="tablist">
            <button v-for="(_, name) in samples" :key="name" role="tab" :aria-selected="tab === name" @click="tab = name">{{ name }}</button>
          </div>
          <pre v-html="samples[tab].lines" />
          <div class="resbar">
            <span>{{ samples[tab].request }}</span>
            <i :class="{ bad: samples[tab].status === '422' }">{{ samples[tab].status }}</i>
          </div>
        </div>
      </section>

      <section class="prods">
        <a v-for="item in products" :key="item.name" class="prod" :href="href(item.link)">
          <pre class="vis" v-html="item.preview" />
          <span class="tag">{{ item.tag }}</span>
          <h3>{{ item.name }}</h3>
          <p>{{ item.text }}</p>
          <span class="o-link">Learn more →</span>
        </a>
      </section>

      <section id="framework" class="o-sec">
        <div class="o-label"><b>01</b> The framework</div>
        <div class="fw">
          <div>
            <h2>The parts an API needs, in one small framework.</h2>
            <p class="o-lead">PSR standards, PHP 8.2 and up, worker mode by default, PHPStan at the maximum level in a blocking CI.</p>
            <div class="win stick">
              <div class="tabs"><button aria-selected="true">orbel check</button></div>
              <pre>$ ./orbel check
<span class="s">✓</span> style     PHP-CS-Fixer
<span class="s">✓</span> analyse   PHPStan, level max
<span class="s">✓</span> tests     PHPUnit</pre>
            </div>
          </div>
          <ol class="caps">
            <li v-for="([title, text, page], index) in capabilities" :key="title">
              <a :href="withBase(`/php/0.x/${page}`)">
                <span class="n">{{ String(index + 1).padStart(2, '0') }}</span>
                <span class="t">{{ title }}</span>
                <span class="d">{{ text }}</span>
              </a>
            </li>
          </ol>
        </div>
      </section>
    </div>

    <section class="ai">
      <div class="o-frame dark-frame">
        <div class="o-sec">
          <div class="o-label"><b>02</b> AI native</div>
          <div class="o-sh">
            <div>
              <h2>Built for the agents that write your code.</h2>
              <p>An agent finds the rules, the recipes and the real state of the application. Your API speaks MCP too.</p>
            </div>
            <a class="o-link" :href="withBase('/php/0.x/ai-agents')">AI guide →</a>
          </div>
          <div class="aig">
            <div v-for="[code, title, text] in ai" :key="code" class="aic">
              <code>{{ code }}</code>
              <h3>{{ title }}</h3>
              <p>{{ text }}</p>
            </div>
          </div>
          <pre class="term"><span class="s">agent</span> add a discount field to products
<span class="c">  read   AGENTS.md, .ai/skills/orbel-endpoint</span>
<span class="c">  call   list-routes</span>
<span class="c">  edit   src/Products/ProductResource.php</span>
<span class="c">  call   run-check</span>
<span class="s">  ✓ style  ✓ analyse  ✓ tests</span></pre>
        </div>
      </div>
    </section>

    <div class="o-frame">
      <section class="o-sec">
        <div class="o-label"><b>03</b> Languages</div>
        <div class="o-sh">
          <div>
            <h2>One approach, every language.</h2>
            <p>The same routes, commands and JSON output. PHP first, then Go and Rust on the same specification.</p>
          </div>
        </div>
        <div class="langs">
          <div class="lang">
            <div class="top"><h3>PHP</h3><span class="st"><i class="dot ok" />Available</span></div>
            <p>The framework, its skeleton and Capsule, at version 0.3.</p>
            <code>composer create-project orbel/php</code>
          </div>
          <div class="lang off">
            <div class="top"><h3>Go</h3><span class="st"><i class="dot" />In design</span></div>
            <p>The same conventions, built on the standard library.</p>
            <code>github.com/orbelhq/go-framework</code>
          </div>
          <div class="lang off">
            <div class="top"><h3>Rust</h3><span class="st"><i class="dot" />In design</span></div>
            <p>The same conventions, built on axum, as the orbel crate.</p>
            <code>cargo add orbel</code>
          </div>
        </div>
      </section>

      <section class="o-sec">
        <div class="o-label"><b>04</b> Blog</div>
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

      <section class="o-sec">
        <div class="o-label"><b>05</b> Releases</div>
        <div class="o-sh">
          <div>
            <h2>Releases you can plan for.</h2>
            <p>Semantic versions. The framework, its skeleton and Capsule ship the same minor.</p>
          </div>
          <a class="o-link" href="https://github.com/orbelhq/php-framework/blob/0.x/CHANGELOG.md">Changelog →</a>
        </div>
        <div class="rel">
          <div v-for="[version, state, text] in releases" :key="version" :class="state.toLowerCase()">
            <b>{{ version }}</b><small>{{ state }}</small>
            <p>{{ text }}</p>
          </div>
        </div>
        <div class="policy">
          <div><b>18 months</b><span>of bug fixes for each major</span></div>
          <div><b>2 years</b><span>of security fixes for each major</span></div>
          <div><b>1 minor</b><span>of notice before anything is removed</span></div>
        </div>
      </section>

      <section class="comm">
        <a href="https://github.com/orbelhq"><span class="o-label"><b>06</b> Community</span><h3>GitHub</h3><p>Issues and every line of code, under the MIT license.</p></a>
        <a href="https://github.com/orbelhq/php-framework/blob/0.x/CONTRIBUTING.md"><span class="o-label">&nbsp;</span><h3>Contribute</h3><p>One commit per pull request, checks that run like the CI.</p></a>
        <a href="https://github.com/orbelhq/.github/blob/main/CODE_OF_CONDUCT.md"><span class="o-label">&nbsp;</span><h3>Code of conduct</h3><p>How we work together, and how to reach us.</p></a>
      </section>

      <section class="o-sec final">
        <h2>Start your next API in one command.</h2>
        <div class="ctas">
          <a class="o-btn main" :href="withBase('/php/0.x/installation')">Get started →</a>
          <a class="o-btn line" href="https://github.com/orbelhq/php-framework">Star on GitHub</a>
        </div>
      </section>

      <footer class="foot">
        <div class="cols">
          <div>
            <img class="flogo only-light" :src="withBase('/logo-light.svg')" alt="Orbel" />
            <img class="flogo only-dark" :src="withBase('/logo-dark.svg')" alt="Orbel" />
            <p>A lightweight, API-first framework and the tools around it. Open source under the MIT license.</p>
          </div>
          <div>
            <h4>Framework</h4>
            <a :href="withBase('/php/0.x/installation')">Installation</a>
            <a :href="withBase('/php/0.x/routing')">Routing</a>
            <a :href="withBase('/php/0.x/openapi')">OpenAPI</a>
            <a :href="withBase('/php/0.x/mcp')">MCP</a>
          </div>
          <div>
            <h4>Products</h4>
            <a :href="withBase('/php/0.x/docker')">Capsule</a>
            <a href="https://github.com/orbelhq/station/releases">Station</a>
            <a href="https://github.com/orbelhq/cli">CLI</a>
          </div>
          <div>
            <h4>Resources</h4>
            <a :href="withBase('/blog/')">Blog</a>
            <a href="https://github.com/orbelhq/php-framework/blob/0.x/CHANGELOG.md">Changelog</a>
            <a :href="withBase('/llms.txt')">llms.txt</a>
          </div>
          <div>
            <h4>Community</h4>
            <a href="https://github.com/orbelhq">GitHub</a>
            <a href="https://github.com/orbelhq/php-framework/blob/0.x/CONTRIBUTING.md">Contributing</a>
            <a href="https://github.com/orbelhq/.github/blob/main/CODE_OF_CONDUCT.md">Code of conduct</a>
          </div>
        </div>
        <div class="legal"><span>© 2026 Orbel</span><span>PHP 0.3 · Go and Rust in design</span></div>
      </footer>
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
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
  gap: clamp(40px, 5vw, 72px);
  align-items: center;
  padding-block: clamp(64px, 8vw, 120px);
}

.hero h1 {
  font-size: clamp(44px, 5.6vw, 72px);
  font-weight: 600;
  letter-spacing: -0.045em;
  line-height: 1.02;
}

.intro {
  display: grid;
  gap: 14px;
  max-width: 46ch;
  margin-top: 24px;
  color: var(--vp-c-text-2);
  font-size: 18px;
}

.intro b {
  color: var(--vp-c-text-1);
  font-weight: 500;
}

.ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 36px;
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

.win {
  overflow: hidden;
  border-radius: 12px;
  background: var(--o-deep);
  color: #d6d8df;
  box-shadow: 0 0 0 1px #000;
}

.tabs {
  display: flex;
  gap: 2px;
  padding: 6px 6px 0;
  overflow-x: auto;
  background: #0b0d12;
}

.tabs button {
  min-height: 38px;
  padding: 9px 14px;
  border-radius: 6px 6px 0 0;
  color: #7d8190;
  font: 12.5px var(--vp-font-family-mono);
  white-space: nowrap;
}

.tabs button[aria-selected='true'] {
  background: var(--o-deep);
  color: var(--o-cream);
}

.win pre {
  min-height: 232px;
  margin: 0;
  padding: 22px 22px 26px;
  overflow-x: auto;
  font: 12.5px/1.8 var(--vp-font-family-mono);
}

.stick pre {
  min-height: 0;
}

.resbar {
  display: flex;
  justify-content: space-between;
  padding: 12px 24px;
  border-top: 1px solid #232733;
  color: #9ea2ad;
  font: 12.5px var(--vp-font-family-mono);
}

.resbar i {
  color: #7fd8cb;
  font-style: normal;
}

.resbar i.bad {
  color: #ff8a5c;
}

:deep(.k) {
  color: #ff8a5c;
}

:deep(.s) {
  color: #7fd8cb;
}

:deep(.c) {
  color: #6b7080;
}

:deep(.f) {
  color: #f6f3ec;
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

.prod:hover {
  background: var(--vp-c-bg-elv);
}

.vis {
  height: 132px;
  margin: 0 0 14px;
  padding: 16px;
  overflow: hidden;
  border-radius: 10px;
  background: var(--o-deep);
  color: #9ea2ad;
  font: 11.5px/1.7 var(--vp-font-family-mono);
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

.fw {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(40px, 5vw, 80px);
}

.fw .o-lead {
  max-width: 46ch;
}

.stick {
  position: sticky;
  top: calc(var(--vp-nav-height) + var(--vp-layout-top-height) + 32px);
  margin-top: 40px;
}

.caps {
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--vp-c-divider);
  list-style: none;
}

.caps a {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  gap: 4px 12px;
  padding: 18px 0;
  border-bottom: 1px solid var(--vp-c-divider);
}

.caps .n {
  grid-row: span 2;
  padding-top: 3px;
  color: var(--vp-c-text-3);
  font: 500 13px var(--vp-font-family-mono);
}

.caps .t {
  font-size: 17px;
  font-weight: 500;
  letter-spacing: -0.015em;
}

.caps .d {
  color: var(--vp-c-text-2);
  font-size: 14.5px;
}

.caps a:hover .t {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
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
  color: #ff8a5c;
}

.ai .o-sh p {
  color: #a5a9b4;
}

.ai .o-link {
  color: var(--o-cream);
}

.aig {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  overflow: hidden;
  border: 1px solid #262a35;
  border-radius: 12px;
  background: #262a35;
}

.aic {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 28px 24px;
  background: var(--o-deep);
}

.aic code {
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: 6px;
  background: #1a1d26;
  color: var(--o-cream);
  font-size: 13px;
}

.aic p {
  color: #a5a9b4;
  font-size: 14.5px;
}

.term {
  margin: 24px 0 0;
  padding: 22px 24px;
  overflow-x: auto;
  border: 1px solid #262a35;
  border-radius: 12px;
  background: #0a0c10;
  color: #d6d8df;
  font: 13px/1.85 var(--vp-font-family-mono);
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
  background: #b8b3a7;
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

.rel {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  border-top: 1px solid var(--vp-c-divider);
}

.rel div {
  position: relative;
  padding: 20px 20px 0 0;
}

.rel .done::before,
.rel .current::before {
  position: absolute;
  top: -1px;
  right: 0;
  left: 0;
  height: 1px;
  background: var(--vp-c-text-1);
  content: '';
}

.rel .current::before {
  top: -2px;
  height: 3px;
  background: var(--o-flare);
}

.rel b {
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.03em;
}

.rel small {
  display: block;
  margin: 4px 0 10px;
  color: var(--vp-c-text-3);
  font: 500 12.5px var(--vp-font-family-mono);
}

.rel .current small {
  color: var(--vp-c-brand-1);
}

.rel p {
  max-width: 24ch;
  color: var(--vp-c-text-2);
  font-size: 14px;
}

.policy {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin-top: 48px;
}

.policy div {
  padding-top: 16px;
  border-top: 1px solid var(--vp-c-divider);
}

.policy b {
  display: block;
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.03em;
}

.policy span {
  color: var(--vp-c-text-2);
  font-size: 14px;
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

.foot {
  padding: 56px clamp(20px, 5vw, 72px) 64px;
  color: var(--vp-c-text-2);
  font-size: 14px;
}

.foot .cols {
  display: grid;
  grid-template-columns: 1.5fr repeat(4, minmax(0, 1fr));
  gap: 32px;
}

.foot .cols > div {
  display: grid;
  align-content: start;
  gap: 10px;
}

.flogo {
  height: 24px;
}

.foot h4 {
  margin: 0 0 4px;
  color: var(--vp-c-text-1);
  font-size: 14px;
  font-weight: 500;
}

.foot a:hover {
  color: var(--vp-c-text-1);
}

.legal {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  margin-top: 56px;
  padding-top: 24px;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 13px;
}

@media (max-width: 1000px) {
  .prods {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .prod:nth-child(2) {
    border-right: 0;
  }

  .prod:nth-child(-n + 2) {
    border-bottom: 1px solid var(--vp-c-divider);
  }

  .aig {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 960px) {
  .hero,
  .fw {
    grid-template-columns: minmax(0, 1fr);
  }

  .stick {
    position: static;
  }

  .posts {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }

  .post:first-child {
    grid-column: 1 / -1;
  }

  .foot .cols {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .foot .cols > div:first-child {
    grid-column: 1 / -1;
  }
}

@media (max-width: 800px) {
  .langs,
  .comm,
  .policy,
  .final {
    grid-template-columns: minmax(0, 1fr);
  }

  .comm a {
    border-right: 0;
    border-bottom: 1px solid var(--vp-c-divider);
  }

  .rel {
    grid-template-columns: 1fr;
    border-top: 0;
    border-left: 1px solid var(--vp-c-divider);
  }

  .rel div {
    padding: 0 0 24px 20px;
  }

  .rel .done::before,
  .rel .current::before {
    top: 0;
    bottom: 0;
    left: -1px;
    width: 1px;
    height: auto;
  }

  .rel .current::before {
    left: -2px;
    width: 3px;
  }
}

@media (max-width: 560px) {
  .prods,
  .aig,
  .posts {
    grid-template-columns: minmax(0, 1fr);
  }

  .prod {
    border-right: 0;
    border-bottom: 1px solid var(--vp-c-divider);
  }
}
</style>
