import { useUserStore } from '@/stores/modules/user'

/** 在 <script setup> 中便捷判断权限与角色 */
export function usePermission() {
  const userStore = useUserStore()

  return {
    hasPermission: (permission: string | string[]) => userStore.hasPermission(permission),
    hasRole: (roles: string | string[]) => userStore.hasRole(roles),
  }
}
