import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { h } from 'vue'
import { followAppearance } from './appearance'
import BlogIndex from './components/BlogIndex.vue'
import CopyPage from './components/CopyPage.vue'
import CloudPage from './components/CloudPage.vue'
import CompaniesPage from './components/CompaniesPage.vue'
import DocsIndex from './components/DocsIndex.vue'
import DocSwitcher from './components/DocSwitcher.vue'
import FrameworkPage from './components/FrameworkPage.vue'
import HomePage from './components/HomePage.vue'
import EventsPage from './components/EventsPage.vue'
import JobsPage from './components/JobsPage.vue'
import LanguagePage from './components/LanguagePage.vue'
import LegalPage from './components/LegalPage.vue'
import PartnersPage from './components/PartnersPage.vue'
import StatusPage from './components/StatusPage.vue'
import TrainingPage from './components/TrainingPage.vue'
import OldVersion from './components/OldVersion.vue'
import PreviewNote from './components/PreviewNote.vue'
import PostHeader from './components/PostHeader.vue'
import SidebarSearch from './components/SidebarSearch.vue'
import SiteFooter from './components/SiteFooter.vue'
import SiteHeader from './components/SiteHeader.vue'
import { registerTools } from './webmcp'
import './style.css'

export default {
  extends: DefaultTheme,
  setup: followAppearance,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'layout-top': () => [h(SiteHeader), h(DocSwitcher, { place: 'bar' })],
      'sidebar-nav-before': () => [h(SidebarSearch), h(DocSwitcher, { place: 'sidebar' })],
      'aside-outline-before': () => h(CopyPage),
      'doc-before': () => [h(OldVersion), h(PreviewNote), h(PostHeader)],
      'layout-bottom': () => h(SiteFooter),
    }),
  enhanceApp({ app }) {
    app.component('HomePage', HomePage)
    app.component('CloudPage', CloudPage)
    app.component('CompaniesPage', CompaniesPage)
    app.component('FrameworkPage', FrameworkPage)
    app.component('EventsPage', EventsPage)
    app.component('JobsPage', JobsPage)
    app.component('PartnersPage', PartnersPage)
    app.component('LanguagePage', LanguagePage)
    app.component('LegalPage', LegalPage)
    app.component('StatusPage', StatusPage)
    app.component('TrainingPage', TrainingPage)
    app.component('BlogIndex', BlogIndex)
    app.component('DocsIndex', DocsIndex)

    if (!import.meta.env.SSR) registerTools()
  },
} satisfies Theme
