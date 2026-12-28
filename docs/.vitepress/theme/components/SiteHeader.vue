<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'
import { isGuidePage } from '../guides'
import { cloud, framework, groups } from '../menu'

// The header of the site. The documentation keeps the navigation of VitePress, with its search and its languages.
const menu = [framework, cloud, ...groups]
const { page } = useData()
const route = useRoute()
const shown = computed(() => !isGuidePage(page.value.relativePath))
// Every page of the site begins on black, except an article, which is a page to read.
const night = computed(() => !/^blog\/(?!index\.md)/.test(page.value.relativePath))
const open = ref(false)
const group = ref('')
const header = ref<HTMLElement>()

function current(link: string): 'page' | undefined {
  return route.path.startsWith(link) ? 'page' : undefined
}

function close(): void {
  open.value = false
  group.value = ''
}

// Escape closes what is open, and gives the focus back to the button that opened it.
function escape(): void {
  const button = group.value ? `[aria-controls="menu-${group.value}"]` : open.value ? '.burger' : ''
  close()
  if (button) header.value?.querySelector<HTMLElement>(button)?.focus()
}

// A menu closes when the focus, or a click, leaves the header.
function leave(event: FocusEvent): void {
  if (!header.value?.contains(event.relatedTarget as Node)) group.value = ''
}

watch(() => route.path, close)
</script>

<template>
  <header v-if="shown" ref="header" class="site-header" :class="{ 'o-night': night }" @keydown.esc="escape" @focusout="leave">
    <div class="o-page bar">
      <a class="home" :href="withBase('/')">
        <img class="only-light" :src="withBase('/logo-light.svg')" alt="Orbel, home" />
        <img class="only-dark" :src="withBase('/logo-dark.svg')" alt="Orbel, home" />
      </a>
      <button class="burger" :aria-expanded="open" aria-controls="site-menu" @click="open = !open">{{ open ? 'Close' : 'Menu' }}</button>
      <nav id="site-menu" :class="{ open }" aria-label="Site">
        <ul>
          <li v-for="entry in menu" :key="entry.name" :class="{ group: 'items' in entry }">
            <a v-if="'link' in entry" :href="withBase(entry.link)" :aria-current="current(entry.link)" @click="close">{{ entry.name }}</a>
            <template v-else>
              <button :class="{ here: entry.items.some(({ link }) => current(link)) }" :aria-expanded="group === entry.name" :aria-controls="`menu-${entry.name}`" @click="group = group === entry.name ? '' : entry.name">
                {{ entry.name }}
                <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4" /></svg>
              </button>
              <ul :id="`menu-${entry.name}`">
                <li v-for="item in entry.items" :key="item.name">
                  <a :href="withBase(item.link)" :aria-current="current(item.link)" @click="close">{{ item.name }}<small v-if="item.text">{{ item.text }}</small></a>
                </li>
              </ul>
            </template>
          </li>
        </ul>
        <a class="docs" :href="withBase('/docs')" :aria-current="current('/docs')">Documentation</a>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: relative;
  z-index: 20;
  background: var(--vp-c-bg);
}

.bar {
  display: flex;
  align-items: center;
  height: 88px;
}

.home {
  margin-right: auto;
}

.home img {
  height: 34px;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

nav,
nav > ul {
  display: flex;
  align-items: center;
}

nav > ul > li {
  position: relative;
}

nav > ul > li > a,
.group > button {
  display: flex;
  align-items: center;
  gap: 7px;
  min-height: 44px;
  padding: 0 14px;
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

nav > ul > li > a:hover,
nav > ul > li > a[aria-current],
.group > button:hover,
.group > .here {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 6px;
}

svg {
  color: var(--vp-c-text-2);
  transition: transform 0.2s;
}

[aria-expanded='true'] > svg {
  transform: rotate(180deg);
}

.group > ul {
  position: absolute;
  top: 48px;
  left: -10px;
  width: 272px;
  padding: 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: var(--o-radius);
  background: var(--vp-c-bg);
  opacity: 0;
  visibility: hidden;
  transform: translateY(-4px);
  transition: 0.16s;
}

.group > [aria-expanded='true'] + ul {
  opacity: 1;
  visibility: visible;
  transform: none;
}

.group li a {
  display: block;
  padding: 11px 16px;
  border-radius: var(--o-radius-small);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

.group li a:hover,
.group li a[aria-current] {
  background: var(--vp-c-bg-soft);
}

small {
  display: block;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

.docs {
  display: flex;
  align-items: center;
  min-height: 44px;
  margin-left: 14px;
  padding: 0 18px;
  border: 1px solid var(--o-control);
  border-radius: 999px;
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
  transition: background-color 0.16s ease-out, color 0.16s ease-out;
}

.docs:is(:hover, [aria-current]) {
  border-color: var(--vp-c-text-1);
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
}

.burger {
  display: none;
  min-height: 44px;
  font-size: var(--t-1);
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.5;
}

@media (max-width: 53.75em) {
  .bar {
    height: 72px;
  }

  .burger {
    display: block;
  }

  nav {
    position: absolute;
    top: 72px;
    right: 0;
    left: 0;
    display: none;
    flex-direction: column;
    align-items: stretch;
    height: calc(100vh - 72px);
    height: calc(100dvh - 72px);
    overflow: auto;
    padding: 12px var(--o-edge) 32px;
    background: var(--vp-c-bg);
  }

  nav.open {
    display: flex;
  }

  nav > ul {
    display: block;
  }

  .group > button {
    min-height: 0;
    padding: 18px 0 4px;
    color: var(--vp-c-text-2);
    font-size: var(--t-1);
    letter-spacing: 0;
    line-height: 1.5;
    text-decoration: none;
    pointer-events: none;
  }

  .group + li:not(.group) {
    margin-top: 10px;
  }

  li:not(.group) + .group {
    margin-top: 10px;
    border-top: 1px solid var(--vp-c-divider);
  }

  .group svg {
    display: none;
  }

  .group > ul {
    position: static;
    width: auto;
    padding: 0 0 10px;
    border: 0;
    border-bottom: 1px solid var(--vp-c-divider);
    border-radius: 0;
    opacity: 1;
    visibility: visible;
    transform: none;
  }

  .group li a {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    padding: 9px 0;
    background: none !important;
    font-size: var(--t-3);
    letter-spacing: -0.012em;
    line-height: 1.4;
  }

  small {
    letter-spacing: 0;
    text-align: right;
  }

  nav > ul > li > a {
    min-height: 0;
    padding: 9px 0;
    font-size: var(--t-3);
    letter-spacing: -0.012em;
    line-height: 1.4;
  }

  .docs {
    flex: none;
    justify-content: center;
    min-height: 52px;
    margin: 24px 0 0;
  }
}
</style>
