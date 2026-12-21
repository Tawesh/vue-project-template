import type { App } from 'vue'
import { permission } from './permission'
import { role } from './role'

/** 注册全局自定义指令 */
export function setupDirectives(app: App): void {
  app.directive('permission', permission)
  app.directive('role', role)
}

export { permission, role }
