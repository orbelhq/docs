<script setup lang="ts">
import { withBase } from 'vitepress'
import { latest } from '../guides'

// The entry of the documentation: one card per framework, with what it needs and the pages readers open most.
const guides = [
  {
    name: 'Orbel PHP',
    slug: 'php' as const,
    language: 'PHP',
    line: 'The API-first framework for PHP 8.4, with versioned routes, typed validation and MCP built in.',
    needs: `orbel/framework ${latest('php')} · PHP 8.4 or later`,
    pages: [
      ['Installation', 'installation'],
      ['Routing', 'routing'],
      ['Validation', 'validation'],
      ['Controllers', 'controllers'],
      ['Models and tables', 'tables'],
      ['MCP', 'mcp'],
    ],
  },
  {
    name: 'Orbel Go',
    slug: 'go' as const,
    language: 'Go',
    line: 'The same contract-first approach in idiomatic Go, with typed handlers and a single binary.',
    needs: `go-framework ${latest('go')} · Go 1.26 or later`,
    pages: [
      ['Installation', 'installation'],
      ['Routing', 'routing'],
      ['Validation', 'validation'],
      ['Handlers', 'handlers'],
      ['Models and tables', 'tables'],
      ['MCP', 'mcp'],
    ],
  },
  {
    name: 'Orbel Rust',
    slug: 'rust' as const,
    language: 'Rust',
    line: 'The same contract on Axum and serde: a handler that Orbel cannot describe does not compile.',
    needs: `orbel ${latest('rust')} · Rust 1.98 or later`,
    pages: [
      ['Installation', 'installation'],
      ['Routing', 'routing'],
      ['Validation', 'validation'],
      ['Handlers', 'handlers'],
      ['Models and tables', 'tables'],
      ['MCP', 'mcp'],
    ],
  },
  {
    name: 'Orbel Node.js',
    slug: 'node' as const,
    language: 'Node.js',
    line: 'The same contract in TypeScript, with Zod for the inputs and Kysely for the queries.',
    needs: `@orbel/framework ${latest('node')} · Node.js 26 or later`,
    pages: [
      ['Installation', 'installation'],
      ['Routing', 'routing'],
      ['Validation', 'validation'],
      ['Controllers', 'controllers'],
      ['Models and tables', 'tables'],
      ['MCP', 'mcp'],
    ],
  },
  {
    name: 'Orbel Kotlin (release candidate)',
    slug: 'kotlin' as const,
    language: 'Kotlin',
    line: 'The same contract on coroutines, with value classes for the ids and sealed classes for the errors. Wait for 0.1.0 before production.',
    needs: `com.orbelhq:orbel ${latest('kotlin')} · JDK 21`,
    pages: [
      ['Installation', 'installation'],
      ['Routing', 'routing'],
      ['Validation', 'validation'],
      ['Controllers', 'controllers'],
      ['Models and tables', 'tables'],
      ['What is missing', 'releases'],
    ],
  },
]
</script>

<template>
  <div class="o-frame entry">
    <section class="hero">
      <h1>Documentation and guides for building APIs with Orbel.</h1>
      <p>
        Build your API in PHP, Go, Rust, Node.js or Kotlin. Each guide takes you from installation to testing, in the same
        order in every language.
      </p>
    </section>

    <section class="intro">
      <h2><b>Open-source frameworks.</b> Pick the language of your team; the routes, the contract and the tools stay the same.</h2>
    </section>

    <section class="grid">
      <article v-for="guide in guides" :key="guide.slug" class="card">
        <a class="band" :class="guide.slug" :href="withBase(`/${guide.slug}/${latest(guide.slug)}/installation`)" :aria-label="guide.name">
          <strong>{{ guide.language }}</strong>
          <span>{{ guide.needs }}</span>
        </a>
        <div class="body">
          <h3><a :href="withBase(`/${guide.slug}/${latest(guide.slug)}/installation`)">{{ guide.name }}</a></h3>
          <p>{{ guide.line }}</p>
          <div class="label">Popular pages</div>
          <ul>
            <li v-for="[text, page] in guide.pages" :key="page">
              <a :href="withBase(`/${guide.slug}/${latest(guide.slug)}/${page}`)">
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

.card:nth-child(even) {
  border-left: 1px solid var(--vp-c-divider);
}

/* The last card of an odd number takes the whole row. */
.card:last-child:nth-child(odd) {
  grid-column: 1 / -1;
}

.card:nth-child(n + 3) {
  border-top: 1px solid var(--vp-c-divider);
}

.band {
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 220px;
  padding: 0 clamp(24px, 4vw, 48px);
  overflow: hidden;
}

.band.php,
.band.node,
.band.kotlin {
  background: #11131a;
}

/* In the dark theme the cards stay calm: a raised grey, a deeper orange. */
.dark .band.php,
.dark .band.node,
.dark .band.kotlin {
  background: #1f232d;
}

.dark .band.go,
.dark .band.rust {
  background: #b8400f;
}

.band.go,
.band.rust {
  background: var(--o-flare);
}

.band strong {
  color: #fff;
  font-size: 64px;
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1;
}

.band span {
  margin-top: 16px;
  color: #fff;
  font: 14px var(--vp-font-family-mono);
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

  .band strong {
    font-size: 48px;
  }
}
</style>
