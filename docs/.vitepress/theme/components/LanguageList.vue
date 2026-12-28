<script setup lang="ts">
// The five languages of Orbel, each with the repository to follow until its guide is published.
const languages = [
  { name: 'PHP', link: 'https://github.com/orbelhq/php-framework' },
  { name: 'Go', link: 'https://github.com/orbelhq/go-framework' },
  { name: 'Rust', link: 'https://github.com/orbelhq/rust-framework' },
  { name: 'Node.js', link: 'https://github.com/orbelhq/node-framework' },
  { name: 'Kotlin', link: 'https://github.com/orbelhq/kotlin-framework' },
]

defineProps<{ large?: boolean }>()
</script>

<template>
  <ul class="languages" :class="{ large }">
    <li v-for="language in languages" :key="language.name">
      <a :href="language.link">
        <span class="name">{{ language.name }}</span>
        <span class="go">On GitHub</span>
      </a>
    </li>
  </ul>
</template>

<style scoped>
.languages {
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--vp-c-divider);
  list-style: none;
}

.languages li {
  margin: 0;
  border-bottom: 1px solid var(--vp-c-divider);
}

.languages a {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0 24px;
  align-items: baseline;
  padding: 18px 0;
  color: var(--vp-c-text-1);
  text-decoration: none;
}

.name {
  font-size: 20px;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.go {
  font-size: 15px;
  text-decoration: underline;
  text-decoration-color: var(--o-control);
  text-underline-offset: 4px;
}

.languages a:hover .go {
  text-decoration-color: currentColor;
}

.large .name {
  font-size: clamp(32px, 4.8vw, 64px);
  letter-spacing: -0.045em;
  line-height: 1.15;
}

.large li:last-child,
.large {
  border: 0;
}

.large li:first-child a {
  padding-top: 0;
}
</style>
