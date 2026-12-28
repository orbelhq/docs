<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, withBase } from 'vitepress'
import { firstPage, guides, isGuidePage, latest, pageIn, type GuideLanguage } from '../guides'

// The language and version menus of a guide. On wide screens they sit in a bar under the navigation, on small
// screens at the top of the sidebar.
defineProps<{ place: 'bar' | 'sidebar' }>()

const languages = (Object.keys(guides) as GuideLanguage[]).map((slug) => ({ name: guides[slug].name, slug }))

const route = useRoute()
const root = ref<HTMLElement>()
const open = ref<'' | 'language' | 'version'>('')
const parts = computed(() => route.path.split('/').filter(Boolean))
const language = computed(() => (isGuidePage(route.path.slice(1)) ? languages.find((item) => item.slug === parts.value[0]) : undefined))
const version = computed(() => parts.value[1] ?? '')
const versions = computed(() =>
  language.value ? guides[language.value.slug].versions.map((name, index) => ({ name, note: index === 0 ? 'Latest' : '' })) : [],
)
const page = computed(() => (parts.value[2] ?? firstPage).replace(/\.html$/, ''))

// The address of the same subject in another guide, so a reader who switches keeps reading about it.
function link(slug: string, name: string): string {
  return withBase(`/${slug}/${name}/${pageIn(`${slug}/${name}`, page.value)}`)
}

function toggle(menu: 'language' | 'version') {
  open.value = open.value === menu ? '' : menu
}

// A click outside the two menus closes the open one, also a click on the empty part of the bar.
function close(event: MouseEvent) {
  const menus = root.value?.querySelectorAll('.menu') ?? []

  if (![...menus].some((menu) => menu.contains(event.target as Node))) {
    open.value = ''
  }
}

// Opening another page closes the menu that led to it.
watch(() => route.path, () => {
  open.value = ''
})

onMounted(() => document.addEventListener('click', close))
onBeforeUnmount(() => document.removeEventListener('click', close))
</script>

<template>
  <div v-if="language" ref="root" class="switcher" :class="place" @keydown.esc="open = ''">
    <div class="menu">
      <span class="label">Language</span>
      <button class="sel" :aria-expanded="open === 'language'" @click="toggle('language')">
        {{ language.name }}
        <svg class="chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      <div v-if="open === 'language'" class="list">
        <a
          v-for="item in languages"
          :key="item.slug"
          :href="link(item.slug, latest(item.slug))"
          :class="{ on: item.slug === language.slug }"
        >
          {{ item.name }}
        </a>
      </div>
    </div>
    <span v-if="versions.length > 1" class="sep" />
    <div v-if="versions.length > 1" class="menu">
      <button class="sel mono" :aria-expanded="open === 'version'" @click="toggle('version')">
        {{ version }}
        <svg class="chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      <div v-if="open === 'version'" class="list">
        <a
          v-for="item in versions"
          :key="item.name"
          :href="link(language.slug, item.name)"
          :class="{ on: item.name === version }"
        >
          <span class="mono">{{ item.name }}</span><small>{{ item.note }}</small>
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.switcher {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* The bar spans the page under the navigation; the sidebar starts under it. */
.switcher.bar {
  position: fixed;
  top: var(--vp-nav-height);
  right: 0;
  left: 0;
  z-index: var(--vp-z-index-nav);
  height: var(--o-docbar-height);
  padding: 0 32px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}

.switcher.sidebar {
  padding: 24px 0 8px;
}

@media (max-width: 959px) {
  .switcher.bar {
    display: none;
  }
}

@media (min-width: 960px) {
  .switcher.sidebar {
    display: none;
  }
}

.menu {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
}

.sel {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  color: var(--vp-c-text-1);
  font-size: var(--t-1);
  font-weight: 500;
}

.label {
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
}

.mono {
  font-family: var(--vp-font-family-mono);
  font-size: var(--t-1);
}

.sep {
  width: 1px;
  height: 16px;
  background: var(--vp-c-divider);
}

.chev {
  width: 14px;
  height: 14px;
  fill: none;
  stroke: var(--vp-c-text-2);
  stroke-width: 2;
  stroke-linecap: round;
}

.list {
  position: absolute;
  top: 38px;
  left: 64px;
  z-index: 20;
  min-width: 160px;
  padding: 6px 0;
  border: 1px solid var(--o-control);
  background: var(--vp-c-bg-elv);
  border-radius: var(--o-radius);
}

.list a {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 12px;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  white-space: nowrap;
}

.list a:hover {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}

.list .on {
  color: var(--vp-c-text-1);
  font-weight: 500;
}

.list small {
  margin-left: auto;
  padding-left: 16px;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
}
</style>
