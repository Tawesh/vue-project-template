import type { AppRouteRecordRaw } from '@/types'
import { constantRoutes as basicRoutes } from './basic'
import dashboardRoute from './modules/dashboard'
import profileRoute from './modules/profile'
import systemRoute from './modules/system'

/**
 * 动态路由：登录后根据角色与权限过滤，并通过 router.addRoute 动态注册
 * 新增业务模块时：在 modules 下新建路由文件并加入 asyncRoutes
 */
export const asyncRoutes: AppRouteRecordRaw[] = [dashboardRoute, systemRoute, profileRoute]

/**
 * 常量路由：基础页面 + 404 兜底
 * 404 必须静态注册：动态路由尚未注册时先由它兜底，避免控制台告警；守卫加载动态路由后会按原地址重新匹配
 */
export const constantRoutes: AppRouteRecordRaw[] = [
  ...basicRoutes,
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '页面不存在', hidden: true },
  },
]
