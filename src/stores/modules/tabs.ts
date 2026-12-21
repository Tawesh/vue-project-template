import { defineStore } from 'pinia'
import type { RouteLocationNormalized } from 'vue-router'

export interface TabView {
  path: string
  fullPath: string
  name: string
  title: string
  affix: boolean
  keepAlive: boolean
}

function toTabView(route: RouteLocationNormalized): TabView | null {
  const name = typeof route.name === 'string' ? route.name : ''
  const title = route.meta.title
  if (!name || !title) return null
  if (route.path.startsWith('/redirect')) return null
  return {
    path: route.path,
    fullPath: route.fullPath,
    name,
    title,
    affix: Boolean(route.meta.affix),
    keepAlive: Boolean(route.meta.keepAlive),
  }
}

interface TabsState {
  /** 已打开的标签页 */
  visitedViews: TabView[]
  /** keep-alive 缓存的组件 name 列表 */
  cachedViews: string[]
}

export const useTabsStore = defineStore('tabs', {
  state: (): TabsState => ({
    visitedViews: [],
    cachedViews: [],
  }),

  actions: {
    /** 根据路由添加标签页（路由变化时调用） */
    addView(route: RouteLocationNormalized) {
      const view = toTabView(route)
      if (!view) return
      const existing = this.visitedViews.find((item) => item.path === view.path)
      if (existing) {
        existing.fullPath = view.fullPath
        existing.title = view.title
        this.syncCached()
        return
      }
      if (view.affix) {
        this.visitedViews.unshift(view)
      } else {
        this.visitedViews.push(view)
      }
      this.syncCached()
    },

    /** 根据标签页集合重新计算 keep-alive 缓存名单 */
    syncCached() {
      this.cachedViews = this.visitedViews.filter((item) => item.keepAlive).map((item) => item.name)
    },

    /** 临时移除某个缓存（用于刷新当前页） */
    removeCachedView(name: string) {
      this.cachedViews = this.cachedViews.filter((item) => item !== name)
    },

    removeView(path: string) {
      this.visitedViews = this.visitedViews.filter((item) => item.affix || item.path !== path)
      this.syncCached()
    },

    removeOtherViews(path: string) {
      this.visitedViews = this.visitedViews.filter((item) => item.affix || item.path === path)
      this.syncCached()
    },

    removeAllViews() {
      this.visitedViews = this.visitedViews.filter((item) => item.affix)
      this.syncCached()
    },

    reset() {
      this.visitedViews = []
      this.cachedViews = []
    },
  },
})
