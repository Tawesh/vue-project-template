import { request } from '@/utils/request'
import type { MenuPayload, SysMenu } from '@/types'

/** 菜单树（目录/菜单/按钮） */
export function getMenuTree(): Promise<SysMenu[]> {
  return request.get<SysMenu[]>('/system/menus')
}

/** 新增菜单 */
export function createMenu(data: MenuPayload): Promise<SysMenu> {
  return request.post<SysMenu>('/system/menus', data)
}

/** 编辑菜单 */
export function updateMenu(id: number, data: Partial<MenuPayload>): Promise<SysMenu> {
  return request.put<SysMenu>('/system/menus/' + id, data)
}

/** 删除菜单 */
export function deleteMenu(id: number): Promise<void> {
  return request.delete<void>('/system/menus/' + id)
}
