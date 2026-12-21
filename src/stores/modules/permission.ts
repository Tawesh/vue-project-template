import { defineStore } from 'pinia'
import type { AppRouteRecordRaw } from '@/types'
import { asyncRoutes } from '@/router/routes'

/** 路由访问校验：meta.roles 与 meta.permission 同时满足才可访问 */
function canAccessRoute(
  route: AppRouteRecordRaw,
  roles: string[],
  hasPermission: (permission: string | string[]) => boolean,
): boolean {
  const meta = route.meta ?? {}
  if (meta.roles?.length && !meta.roles.some((role) => roles.includes(role))) return false
  if (meta.permission && !hasPermission(meta.permission)) return false
  return true
}

/** 按角色与权限过滤动态路由（递归处理子路由，目录下无可见子路由时一并移除） */
export function filterAsyncRoutes(
  routes: AppRouteRecordRaw[],
  roles: string[],
  hasPermission: (permission: string | string[]) => boolean,
): AppRouteRecordRaw[] {
  const result: AppRouteRecordRaw[] = []
  routes.forEach((route) => {
    if (!canAccessRoute(route, roles, hasPermission)) return
    const item: AppRouteRecordRaw = { ...route }
    if (route.children?.length) {
      item.children = filterAsyncRoutes(route.children, roles, hasPermission)
      if (item.children.length === 0) return
    }
    result.push(item)
  })
  return result
}

function sortRoutes(routes: AppRouteRecordRaw[]): AppRouteRecordRaw[] {
  return [...routes]
    .sort((a, b) => (a.meta?.order ?? 0) - (b.meta?.order ?? 0))
    .map((route) =>
      route.children ? { ...route, children: sortRoutes(route.children) } : route,
    )
}

// 已注册动态路由的移除函数（模块级变量，不放入 state 避免不可序列化）
let routeRemovers: Array<() => void> = []

interface PermissionState {
  /** 当前用户可访问的动态路由（用于生成菜单） */
  routes: AppRouteRecordRaw[]
  /** 动态路由是否已生成 */
  isRoutesReady: boolean
}

export const usePermissionStore = defineStore('permission', {
  state: (): PermissionState => ({
    routes: [],
    isRoutesReady: false,
  }),

  actions: {
    /** 生成当前用户可访问的路由表 */
    generateRoutes(roles: string[], hasPermission: (permission: string | string[]) => boolean) {
      const accessed = sortRoutes(filterAsyncRoutes(asyncRoutes, roles, hasPermission))
      this.routes = accessed
      this.isRoutesReady = true
      return accessed
    },

    /** 记录 router.addRoute 返回的移除函数 */
    addRouteRemover(remover: () => void) {
      routeRemovers.push(remover)
    },

    /** 重置动态路由（退出登录 / 切换账号时调用） */
    resetRoutes() {
      routeRemovers.forEach((remove) => remove())
      routeRemovers = []
      this.routes = []
      this.isRoutesReady = false
    },
  },
})
