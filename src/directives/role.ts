import type { Directive, DirectiveBinding } from 'vue'
import { useUserStore } from '@/stores/modules/user'

/**
 * 角色指令：v-role="'admin'" 或 v-role="['admin', 'operator']"
 * 当前用户不具备任一角色时移除元素
 */
function checkRole(el: HTMLElement, binding: DirectiveBinding<string | string[]>): void {
  const userStore = useUserStore()
  if (!userStore.hasRole(binding.value)) {
    el.parentNode?.removeChild(el)
  }
}

export const role: Directive<HTMLElement, string | string[]> = {
  mounted: checkRole,
}
