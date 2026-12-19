import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { h } from 'vue'
import Announce from './components/Announce.vue'
import BlogIndex from './components/BlogIndex.vue'
import CopyPage from './components/CopyPage.vue'
import DocSwitcher from './components/DocSwitcher.vue'
import HomePage from './components/HomePage.vue'
import PostHeader from './components/PostHeader.vue'
import SidebarLinks from './components/SidebarLinks.vue'
import SiteFooter from './components/SiteFooter.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'layout-top': () => h(Announce),
      'sidebar-nav-before': () => h(DocSwitcher),
      'sidebar-nav-after': () => h(SidebarLinks),
      'aside-outline-before': () => h(CopyPage),
      'doc-before': () => h(PostHeader),
      'layout-bottom': () => h(SiteFooter),
    }),
  enhanceApp({ app }) {
    app.component('HomePage', HomePage)
    app.component('BlogIndex', BlogIndex)
  },
} satisfies Theme
