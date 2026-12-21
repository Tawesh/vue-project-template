import BasicLayout from '@/layouts/BasicLayout/index.vue'
import type { AppRouteRecordRaw } from '@/types'

/** 常量路由：无需登录/权限即可访问的基础页面 */
export const constantRoutes: AppRouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', hidden: true },
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/error/403.vue'),
    meta: { title: '无访问权限', hidden: true },
  },
  {
    // 标签页刷新中转：/redirect/system/user?page=2 -> /system/user?page=2
    path: '/redirect',
    component: BasicLayout,
    meta: { hidden: true },
    children: [
      {
        path: '/redirect/:path(.*)',
        name: 'Redirect',
        component: () => import('@/views/redirect/index.vue'),
        meta: { title: '重定向', hidden: true },
      },
    ],
  },
]
