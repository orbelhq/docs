<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { inBrowser, useRoute, withBase } from 'vitepress'
import { counterpart, remember } from '../guides'

// Languages and versions of the guide. A version is a branch (1.x, main, then 2.x), never a minor.
const languages = [
  { name: 'PHP', slug: 'php', available: true },
  { name: 'Go', slug: 'go', available: true },
  { name: 'Rust', slug: 'rust', available: false },
]
const versions = [{ name: '1.x', note: 'current' }]

const route = useRoute()
const open = ref<'' | 'language' | 'version'>('')
const parts = computed(() => route.path.split('/').filter(Boolean))
const language = computed(() => languages.find((item) => item.slug === parts.value[0]) ?? languages[0])
const version = computed(() => parts.value[1] ?? versions[0].name)
const page = computed(() => parts.value[2] ?? 'installation')

// The same page in another language, so a reader who switches keeps reading about the same subject.
function pageIn(slug: string): string {
  return slug === language.value.slug ? page.value : counterpart(page.value)
}

watchEffect(() => {
  if (inBrowser) {
    remember(parts.value[0] ?? '')
  }
})

function toggle(menu: 'language' | 'version') {
  open.value = open.value === menu ? '' : menu
}
</script>

<template>
  <div class="switcher" @keydown.esc="open = ''">
    <div class="menu">
      <button class="sel" :aria-expanded="open === 'language'" @click="toggle('language')">
        <i class="dot ok" />{{ language.name }}
        <svg class="chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      <div v-if="open === 'language'" class="list">
        <component
          :is="item.available ? 'a' : 'span'"
          v-for="item in languages"
          :key="item.slug"
          :href="item.available ? withBase(`/${item.slug}/${versions[0].name}/${pageIn(item.slug)}`) : undefined"
          :class="{ on: item.slug === language.slug, off: !item.available }"
          :title="item.available ? 'Available' : 'Coming later'"
        >
          <i class="dot" :class="{ ok: item.available }" />{{ item.name }}
        </component>
      </div>
    </div>
    <div class="menu">
      <button class="sel" :aria-expanded="open === 'version'" @click="toggle('version')">
        {{ version }}
        <svg class="chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      <div v-if="open === 'version'" class="list">
        <a
          v-for="item in versions"
          :key="item.name"
          :href="withBase(`/${language.slug}/${item.name}/${page}`)"
          :class="{ on: item.name === version }"
        >
          {{ item.name }}<small>{{ item.note }}</small>
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.switcher {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px;
  padding: 20px 0 12px;
}

.menu {
  position: relative;
}

.sel {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-elv);
  font-size: 14px;
  font-weight: 500;
}

.chev {
  width: 14px;
  height: 14px;
  margin-left: auto;
  fill: none;
  stroke: var(--vp-c-text-3);
  stroke-width: 2;
  stroke-linecap: round;
}

.list {
  position: absolute;
  top: 46px;
  left: 0;
  z-index: 20;
  min-width: 100%;
  padding: 4px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-elv);
  box-shadow: 0 12px 32px -16px rgba(17, 19, 26, 0.25);
}

.list a,
.list span {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 14px;
  white-space: nowrap;
}

.list a:hover,
.list .on {
  background: var(--vp-c-bg-soft);
}

.list .off {
  color: var(--vp-c-text-3);
  cursor: default;
}

.list small {
  margin-left: auto;
  padding-left: 12px;
  color: var(--vp-c-text-3);
  font-size: 12px;
}

.dot {
  display: inline-block;
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #c4c4c8;
}

.dot.ok {
  background: var(--o-ion);
}
</style>
