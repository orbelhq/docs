<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { isGuidePage, latest } from '../guides'

// The site footer, under every page that is not a documentation page.
const { page, frontmatter } = useData()
const shown = computed(() => !isGuidePage(page.value.relativePath))
// Framed pages (home, blog) keep the frame lines down to the bottom.
const framed = computed(() => frontmatter.value.layout === 'page')
</script>

<template>
  <div v-if="shown" class="o-frame site-foot" :class="{ plain: !framed }">
    <footer class="foot">
      <div class="cols">
        <div>
          <img class="flogo only-light" :src="withBase('/logo-light.svg')" alt="Orbel" />
          <img class="flogo only-dark" :src="withBase('/logo-dark.svg')" alt="Orbel" />
          <p>An API-first framework for JSON APIs in production, and the tools around it. Open source under the MIT license.</p>
        </div>
        <div>
          <h4>Docs</h4>
          <a :href="withBase(`/php/${latest('php')}/installation`)">PHP guide</a>
          <a :href="withBase(`/go/${latest('go')}/installation`)">Go guide</a>
          <a :href="withBase(`/rust/${latest('rust')}/installation`)">Rust guide</a>
          <a :href="withBase(`/node/${latest('node')}/installation`)">Node.js guide</a>
          <a :href="withBase(`/kotlin/${latest('kotlin')}/installation`)">Kotlin guide</a>
          <a :href="withBase('/llms.txt')">llms.txt</a>
        </div>
        <div>
          <h4>Products</h4>
          <a :href="withBase(`/php/${latest('php')}/docker`)">Capsule</a>
          <a href="https://github.com/orbelhq/station/releases">Station</a>
          <a href="https://github.com/orbelhq/cli">CLI</a>
        </div>
        <div>
          <h4>Resources</h4>
          <a :href="withBase('/blog/')">Blog</a>
          <a :href="`https://github.com/orbelhq/php-framework/blob/${latest('php')}/CHANGELOG.md`">PHP changelog</a>
          <a :href="`https://github.com/orbelhq/go-framework/blob/${latest('go')}/CHANGELOG.md`">Go changelog</a>
          <a :href="`https://github.com/orbelhq/rust-framework/blob/${latest('rust')}/CHANGELOG.md`">Rust changelog</a>
          <a :href="`https://github.com/orbelhq/node-framework/blob/${latest('node')}/CHANGELOG.md`">Node.js changelog</a>
          <a :href="`https://github.com/orbelhq/kotlin-framework/blob/${latest('kotlin')}/CHANGELOG.md`">Kotlin changelog</a>
        </div>
        <div>
          <h4>Community</h4>
          <a href="https://github.com/orbelhq">GitHub</a>
          <a :href="`https://github.com/orbelhq/php-framework/blob/${latest('php')}/CONTRIBUTING.md`">Contributing</a>
          <a href="https://github.com/orbelhq/.github/blob/main/CODE_OF_CONDUCT.md">Code of conduct</a>
        </div>
      </div>
      <div class="legal"><span>© 2026 Orbel</span><span>PHP {{ latest('php') }} · Go {{ latest('go') }} · Rust {{ latest('rust') }} · Node.js {{ latest('node') }} · Kotlin {{ latest('kotlin') }}</span></div>
    </footer>
  </div>
</template>

<style scoped>
.site-foot {
  border-top: 1px solid var(--vp-c-divider);
}

.site-foot.plain {
  max-width: none;
  border-inline: 0;
}

.plain .foot {
  max-width: 1280px;
  margin: 0 auto;
  padding-inline: calc(clamp(23px, 5vw, 72px) + 1px);
}

.foot {
  padding: 56px clamp(23px, 5vw, 72px) 64px;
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

@media (max-width: 960px) {
  .foot .cols {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .foot .cols > div:first-child {
    grid-column: 1 / -1;
  }
}
</style>
