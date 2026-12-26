import { request } from '@/utils/request'
import type { LoginParams, LoginResult, ProfilePayload, TenantOption, UserInfo } from '@/types'

/** 可用租户列表（登录页租户选择，无需登录） */
export function getTenantsApi(): Promise<TenantOption[]> {
  return request.get<TenantOption[]>('/auth/tenants', { showError: false })
}

/** 登录 */
export function loginApi(data: LoginParams): Promise<LoginResult> {
  return request.post<LoginResult>('/auth/login', data)
}

/** 退出登录 */
export function logoutApi(): Promise<void> {
  return request.post<void>('/auth/logout', undefined, { showError: false })
}

/** 获取当前登录用户信息（角色编码 + 权限标识） */
export function getUserInfoApi(): Promise<UserInfo> {
  return request.get<UserInfo>('/auth/userinfo')
}

/** 更新个人资料 */
export function updateProfileApi(data: ProfilePayload): Promise<UserInfo> {
  return request.put<UserInfo>('/auth/profile', data)
}

/** 修改个人密码 */
export function changePasswordApi(data: { oldPassword: string; newPassword: string }): Promise<void> {
  return request.put<void>('/auth/password', data)
}
