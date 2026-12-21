import { request } from '@/utils/request'
import type { PageQuery, PageResult, RolePayload, RoleQuery, SysRole } from '@/types'

/** 角色分页列表 */
export function getRolePage(params: RoleQuery & PageQuery): Promise<PageResult<SysRole>> {
  return request.get<PageResult<SysRole>>('/system/roles', { params })
}

/** 全部启用角色（下拉选项） */
export function getAllRoles(): Promise<SysRole[]> {
  return request.get<SysRole[]>('/system/roles/all')
}

/** 新增角色 */
export function createRole(data: RolePayload): Promise<SysRole> {
  return request.post<SysRole>('/system/roles', data)
}

/** 编辑角色 */
export function updateRole(id: number, data: Partial<RolePayload>): Promise<SysRole> {
  return request.put<SysRole>('/system/roles/' + id, data)
}

/** 删除角色 */
export function deleteRole(id: number): Promise<void> {
  return request.delete<void>('/system/roles/' + id)
}

/** 分配角色权限（菜单/按钮 id 集合） */
export function updateRolePermissions(id: number, menuIds: number[]): Promise<SysRole> {
  return request.put<SysRole>('/system/roles/' + id + '/permissions', { menuIds })
}
