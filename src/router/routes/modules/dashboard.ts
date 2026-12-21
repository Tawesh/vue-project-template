import BasicLayout from '@/layouts/BasicLayout/index.vue'
import type { AppRouteRecordRaw } from '@/types'

/** 工作台（首页，固定在标签页） */
const dashboardRoute: AppRouteRecordRaw = {
  path: '/dashboard',
  name: 'Dashboard',
  component: BasicLayout,
  redirect: '/dashboard',
  meta: { title: '工作台', icon: 'SpeedometerOutline', permission: 'dashboard:view', order: 1, affix: true },
  children: [
    {
      path: '',
      name: 'DashboardIndex',
      component: () => import('@/views/dashboard/index.vue'),
      meta: {
        title: '工作台',
        icon: 'SpeedometerOutline',
        permission: 'dashboard:view',
        affix: true,
        keepAlive: true,
      },
    },
  ],
}

export default dashboardRoute
