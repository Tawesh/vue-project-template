import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { toRaw } from 'vue'
import type { RouteRecordRaw, Router } from 'vue-router'
import { HOME_PATH } from '@/constants'
import { useAppStore, usePermissionStore, useUserStore } from '@/stores'

NProgress.configure({ showSpinner: false, easing: 'ease', speed: 400 })

/** 免登录白名单 */
const WHITE_LIST = ['/login', '/403']

/** 注册全局路由守卫：登录鉴权 + 动态路由 + 页面标题 + 进度条 */
export function setupRouterGuard(router: Router): void {
  router.beforeEach(async (to) => {
    NProgress.start()

    const appStore = useAppStore()
    const userStore = useUserStore()
    const permissionStore = usePermissionStore()

    document.title = to.meta.title ? to.meta.title + ' - ' + appStore.title : appStore.title

    // 已登录
    if (userStore.isLoggedIn) {
      if (to.path === '/login') return { path: HOME_PATH }
      if (userStore.isUserInfoLoaded) return to.path === '/' ? { path: HOME_PATH, replace: true } : true

      // 已登录但动态路由未注册（刷新页面 / 重新登录）：拉取用户信息并注册动态路由
      try {
        await userStore.fetchUserInfo()
        const accessedRoutes = permissionStore.generateRoutes(
          userStore.roles,
          userStore.hasPermission,
        )
        accessedRoutes.forEach((route) => {
          const remover = router.addRoute(toRaw(route) as unknown as RouteRecordRaw)
          permissionStore.addRouteRemover(remover)
        })
        // 动态路由注册完成后按原地址重新匹配；根路径进入首页
        const targetPath = to.path === '/' ? HOME_PATH : to.path
        return { path: targetPath, query: to.query, hash: to.hash, replace: true }
      } catch {
        userStore.resetState()
        permissionStore.resetRoutes()
        return { path: '/login', query: { redirect: to.fullPath } }
      }
    }

    // 未登录
    if (WHITE_LIST.includes(to.path)) return true
    return { path: '/login', query: { redirect: to.fullPath } }
  })

  router.afterEach(() => {
    NProgress.done()
  })

  router.onError(() => {
    NProgress.done()
  })
}
