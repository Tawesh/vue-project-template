import type { Directive, DirectiveBinding } from 'vue'
import { useUserStore } from '@/stores/modules/user'

/**
 * 按钮级权限指令：v-permission="'system:user:add'" 或 v-permission="['a', 'b']"
 * 无权限时移除元素
 */
function checkPermission(el: HTMLElement, binding: DirectiveBinding<string | string[]>): void {
  const userStore = useUserStore()
  if (!userStore.hasPermission(binding.value)) {
    el.parentNode?.removeChild(el)
  }
}

export const permission: Directive<HTMLElement, string | string[]> = {
  mounted: checkPermission,
}
