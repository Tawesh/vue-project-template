import { defineStore } from 'pinia'
import { APP_TITLE, STORAGE_KEYS } from '@/constants'
import { storage } from '@/utils/storage'
import { naiveThemeName } from '@/plugins/naive'

export type ThemeMode = 'light' | 'dark'

interface AppState {
  /** 应用标题 */
  title: string
  /** 主题模式 */
  theme: ThemeMode
  /** 侧边栏是否折叠 */
  sidebarCollapsed: boolean
}

export const useAppStore = defineStore('app', {
  state: (): AppState => ({
    title: APP_TITLE,
    theme: 'light',
    sidebarCollapsed: false,
  }),

  actions: {
    /** 应用初始化主题与侧边栏偏好（在 main.ts 挂载前调用） */
    initPreferences() {
      const savedTheme = storage.get<ThemeMode | null>(STORAGE_KEYS.THEME, null)
      const prefersDark =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
      this.theme = savedTheme ?? (prefersDark ? 'dark' : 'light')
      this.sidebarCollapsed = storage.get<boolean>(STORAGE_KEYS.SIDEBAR_COLLAPSED, false)
      this.applyTheme()
    },

    applyTheme() {
      document.documentElement.classList.toggle('dark', this.theme === 'dark')
      document.documentElement.dataset.theme = this.theme
      naiveThemeName.value = this.theme
    },

    setTheme(theme: ThemeMode) {
      this.theme = theme
      storage.set(STORAGE_KEYS.THEME, theme)
      this.applyTheme()
    },

    toggleTheme() {
      this.setTheme(this.theme === 'dark' ? 'light' : 'dark')
    },

    setSidebarCollapsed(collapsed: boolean) {
      this.sidebarCollapsed = collapsed
      storage.set(STORAGE_KEYS.SIDEBAR_COLLAPSED, collapsed)
    },

    toggleSidebar() {
      this.setSidebarCollapsed(!this.sidebarCollapsed)
    },
  },
})
