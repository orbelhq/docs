import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { h } from 'vue'
import BlogIndex from './components/BlogIndex.vue'
import CopyPage from './components/CopyPage.vue'
import DocSwitcher from './components/DocSwitcher.vue'
import DocsEntry from './components/DocsEntry.vue'
import HomePage from './components/HomePage.vue'
import OldVersion from './components/OldVersion.vue'
import PostHeader from './components/PostHeader.vue'
import SidebarSearch from './components/SidebarSearch.vue'
import SiteFooter from './components/SiteFooter.vue'
import { registerTools } from './webmcp'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'layout-top': () => h(DocSwitcher, { place: 'bar' }),
      'sidebar-nav-before': () => [h(SidebarSearch), h(DocSwitcher, { place: 'sidebar' })],
      'aside-outline-before': () => h(CopyPage),
      'doc-before': () => [h(OldVersion), h(PostHeader)],
      'layout-bottom': () => h(SiteFooter),
    }),
  enhanceApp({ app }) {
    app.component('HomePage', HomePage)
    app.component('BlogIndex', BlogIndex)
    app.component('DocsEntry', DocsEntry)

    if (!import.meta.env.SSR) registerTools()
  },
} satisfies Theme
