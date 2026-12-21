import BasicLayout from '@/layouts/BasicLayout/index.vue'
import type { AppRouteRecordRaw } from '@/types'

/**
 * 系统管理模块路由
 * - permission：访问该页面所需权限标识（对应菜单管理中的菜单/按钮权限）
 * - keepAlive：开启缓存，页面组件 name 需与路由 name 一致（defineOptions({ name: 'SystemUser' })）
 */
const systemRoute: AppRouteRecordRaw = {
  path: '/system',
  name: 'System',
  component: BasicLayout,
  redirect: '/system/user',
  meta: { title: '系统管理', icon: 'SettingsOutline', order: 2, alwaysShow: true },
  children: [
    {
      path: 'user',
      name: 'SystemUser',
      component: () => import('@/views/system/user/index.vue'),
      meta: { title: '用户管理', icon: 'PeopleOutline', permission: 'system:user:list', keepAlive: true },
    },
    {
      path: 'role',
      name: 'SystemRole',
      component: () => import('@/views/system/role/index.vue'),
      meta: { title: '角色管理', icon: 'ShieldCheckmarkOutline', permission: 'system:role:list', keepAlive: true },
    },
    {
      path: 'menu',
      name: 'SystemMenu',
      component: () => import('@/views/system/menu/index.vue'),
      meta: { title: '菜单管理', icon: 'MenuOutline', permission: 'system:menu:list', keepAlive: true },
    },
    {
      path: 'dict',
      name: 'SystemDict',
      component: () => import('@/views/system/dict/index.vue'),
      meta: { title: '字典管理', icon: 'BookOutline', permission: 'system:dict:list', keepAlive: true },
    },
  ],
}

export default systemRoute
