import BasicLayout from '@/layouts/BasicLayout/index.vue'
import type { AppRouteRecordRaw } from '@/types'

/** 个人中心（不在侧边栏展示，从右上角用户菜单进入） */
const profileRoute: AppRouteRecordRaw = {
  path: '/profile',
  name: 'Profile',
  component: BasicLayout,
  meta: { title: '个人中心', hidden: true },
  children: [
    {
      path: '',
      name: 'ProfileIndex',
      component: () => import('@/views/profile/index.vue'),
      meta: { title: '个人中心', icon: 'PersonCircleOutline', hidden: true },
    },
  ],
}

export default profileRoute
