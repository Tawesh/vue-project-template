export const APP_TITLE = import.meta.env.VITE_APP_TITLE || 'Vue Admin Template'

/** 应用版本号（构建时注入，唯一来源为 package.json 的 version） */
export const APP_VERSION = __APP_VERSION__

/** localStorage key 统一前缀，避免与同域其他应用冲突 */
export const STORAGE_PREFIX = 'vue-admin-template:'

export const STORAGE_KEYS = {
  TOKEN: 'token',
  /** 当前（或最近一次）登录的租户编码 */
  TENANT_CODE: 'tenant-code',
  THEME: 'theme',
  SIDEBAR_COLLAPSED: 'sidebar-collapsed',
} as const

export const HOME_PATH = '/dashboard'
export const LOGIN_PATH = '/login'

export const DEFAULT_PAGE_SIZE = 10
export const PAGE_SIZES = [10, 20, 50, 100]
