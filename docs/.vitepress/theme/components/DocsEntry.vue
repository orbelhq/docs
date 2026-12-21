<script setup lang="ts">
import { withBase } from 'vitepress'

// The entry of the documentation: one card per framework, with a route of its guide and the pages readers open most.
const guides = [
  {
    name: 'Orbel PHP',
    slug: 'php',
    line: 'The API-first framework for PHP 8.4, with versioned routes, typed validation and MCP built in.',
    code: [
      [['$router->', ''], ['get', 'call'], ["('/users/{id}', ", ''], ['[UserController::class', 'name'], [", 'show'])", '']],
      [['    ->', ''], ['summary', 'call'], ["('Show a user');", '']],
    ],
    pages: [
      ['Installation', 'installation'],
      ['Routing', 'routing'],
      ['Validation', 'validation'],
      ['Controllers', 'controllers'],
      ['Models and repositories', 'repositories'],
      ['MCP', 'mcp'],
    ],
  },
  {
    name: 'Orbel Go',
    slug: 'go',
    line: 'The same contract-first approach in idiomatic Go, with typed handlers and a single binary.',
    code: [
      [['orbel.', ''], ['Get', 'call'], ['(r, "/users/{id}", ', ''], ['user.Get', 'name'], [').', '']],
      [['    ', ''], ['Summary', 'call'], ['("Show a user")', '']],
    ],
    pages: [
      ['Installation', 'installation'],
      ['Routing', 'routing'],
      ['Validation', 'validation'],
      ['Handlers', 'handlers'],
      ['Services and tables', 'services'],
      ['MCP', 'mcp'],
    ],
  },
]
</script>

<template>
  <div class="o-frame entry">
    <section class="hero">
      <h1>Documentation and guides for building APIs with Orbel.</h1>
      <p>
        Build your API in PHP or Go. Each guide takes you from installation to testing, with the same chapters in both
        languages. Rust and TypeScript are in preparation.
      </p>
    </section>

    <section class="intro">
      <h2><b>Open-source frameworks.</b> Pick the language of your team; the routes, the contract and the tools stay the same.</h2>
    </section>

    <section class="grid">
      <article v-for="guide in guides" :key="guide.slug" class="card">
        <a class="band" :class="guide.slug" :href="withBase(`/${guide.slug}/1.x/installation`)" :aria-label="guide.name">
          <code>
            <span v-for="(line, index) in guide.code" :key="index" class="line">
              <span v-for="([text, kind], at) in line" :key="at" :class="kind">{{ text }}</span>
            </span>
          </code>
        </a>
        <div class="body">
          <h3><a :href="withBase(`/${guide.slug}/1.x/installation`)">{{ guide.name }}</a></h3>
          <p>{{ guide.line }}</p>
          <div class="label">Popular pages</div>
          <ul>
            <li v-for="[text, page] in guide.pages" :key="page">
              <a :href="withBase(`/${guide.slug}/1.x/${page}`)">
                {{ text }}
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
              </a>
            </li>
          </ul>
        </div>
      </article>
    </section>
  </div>
</template>

<style scoped>
.hero {
  padding: clamp(64px, 9vw, 104px) var(--o-edge) 72px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.hero h1 {
  max-width: 19em;
  font-size: clamp(30px, 3.4vw, 36px);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.hero p {
  max-width: 40em;
  margin-top: 24px;
  color: var(--vp-c-text-2);
  font-size: 17px;
  line-height: 1.6;
}

.intro {
  padding: 56px var(--o-edge) 40px;
}

.intro h2 {
  max-width: 34em;
  color: var(--vp-c-text-3);
  font-size: clamp(22px, 2.2vw, 26px);
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.3;
}

.intro b {
  color: var(--vp-c-text-1);
  font-weight: 500;
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border-top: 1px solid var(--vp-c-divider);
  border-bottom: 1px solid var(--vp-c-divider);
}

.card + .card {
  border-left: 1px solid var(--vp-c-divider);
}

.band {
  display: flex;
  align-items: center;
  height: 220px;
  padding: 0 clamp(24px, 4vw, 48px);
  overflow: hidden;
}

.band.php {
  background: var(--o-ink);
}

.band.go {
  background: var(--o-flare);
}

.band code {
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: #fff;
  font: 14px var(--vp-font-family-mono);
  white-space: pre;
}

.band .name {
  color: rgba(255, 255, 255, 0.6);
}

.band.php .call {
  color: #ff9a6e;
}

.band.go .call {
  color: var(--o-ink);
}

.band.go .name {
  color: rgba(17, 19, 26, 0.7);
}

.body {
  padding: 28px clamp(24px, 3vw, 32px) 32px;
}

.body h3 {
  font-size: 20px;
  font-weight: 500;
  letter-spacing: -0.01em;
}

.body h3 a {
  color: var(--vp-c-text-1);
}

.body p {
  margin-top: 8px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
  font-size: 15px;
  line-height: 1.6;
}

.label {
  margin: 20px 0 8px;
  color: var(--vp-c-text-3);
  font: 400 11px var(--vp-font-family-mono);
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

ul {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 40px;
  margin: 0;
  padding: 0;
  list-style: none;
}

li a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 0;
  color: var(--vp-c-text-1);
  font-size: 14.5px;
}

li a:hover {
  color: var(--vp-c-brand-1);
}

li svg {
  width: 14px;
  height: 14px;
  fill: none;
  stroke: var(--vp-c-text-3);
  stroke-width: 2;
  stroke-linecap: round;
}

@media (max-width: 767px) {
  .grid {
    grid-template-columns: 1fr;
  }

  .card + .card {
    border-top: 1px solid var(--vp-c-divider);
    border-left: 0;
  }

  .band code {
    font-size: 12px;
  }
}
</style>
