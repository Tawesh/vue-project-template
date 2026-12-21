import { request } from '@/utils/request'
import type { CommonStatus, PageQuery, PageResult, SysUser, UserPayload, UserQuery } from '@/types'

/** 用户分页列表 */
export function getUserPage(params: UserQuery & PageQuery): Promise<PageResult<SysUser>> {
  return request.get<PageResult<SysUser>>('/system/users', { params })
}

/** 新增用户 */
export function createUser(data: UserPayload): Promise<SysUser> {
  return request.post<SysUser>('/system/users', data)
}

/** 编辑用户 */
export function updateUser(id: number, data: Partial<UserPayload>): Promise<SysUser> {
  return request.put<SysUser>('/system/users/' + id, data)
}

/** 删除用户 */
export function deleteUser(id: number): Promise<void> {
  return request.delete<void>('/system/users/' + id)
}

/** 修改用户状态 */
export function updateUserStatus(id: number, status: CommonStatus): Promise<SysUser> {
  return request.put<SysUser>('/system/users/' + id + '/status', { status })
}

/** 重置用户密码 */
export function resetUserPassword(id: number): Promise<{ password: string }> {
  return request.put<{ password: string }>('/system/users/' + id + '/password')
}
