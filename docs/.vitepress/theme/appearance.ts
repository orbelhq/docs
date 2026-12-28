import { nextTick, onMounted, watch } from 'vue'
import { useData } from 'vitepress'
import { isGuidePage } from './guides'

// The site is always light; only the documentation follows the choice of the reader, light or dark. VitePress sets the
// class when the app is mounted, so the rule comes just after, then on every page. ../config.mts holds the script of the
// first paint.
export function followAppearance(): void {
  const { isDark, page } = useData()
  const apply = () => nextTick(() => document.documentElement.classList.toggle('dark', isDark.value && isGuidePage(page.value.relativePath)))

  onMounted(() => {
    apply()
    watch([isDark, () => page.value.relativePath], apply, { flush: 'post' })
  })
}
