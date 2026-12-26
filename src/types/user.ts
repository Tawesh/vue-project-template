/** 通用启用/禁用状态：1 启用，0 禁用 */
export type CommonStatus = 0 | 1

/** 租户选项（登录页租户选择） */
export interface TenantOption {
  id: number
  code: string
  name: string
}

export interface LoginParams {
  /** 租户编码 */
  tenantCode: string
  username: string
  password: string
}

export interface LoginResult {
  token: string
}

/** 当前登录用户信息（由 /auth/userinfo 返回） */
export interface UserInfo {
  id: number
  /** 所属租户 */
  tenantId: number
  tenantCode: string
  tenantName: string
  username: string
  nickname: string
  avatar: string
  email: string
  phone: string
  roles: string[]
  permissions: string[]
}

/** 系统用户（列表/表单） */
export interface SysUser {
  id: number
  /** 所属租户，由后端根据当前登录租户写入 */
  tenantId: number
  username: string
  nickname: string
  email: string
  phone: string
  status: CommonStatus
  roleIds: number[]
  roleNames?: string[]
  remark?: string
  createTime: string
  lastLoginTime?: string
}

export interface UserQuery {
  keyword?: string
  status?: CommonStatus | null
  roleId?: number | null
}

export interface UserPayload {
  username: string
  nickname: string
  email: string
  phone: string
  roleIds: number[]
  status: CommonStatus
  remark?: string
  password?: string
}

export interface ProfilePayload {
  nickname: string
  email: string
  phone: string
}
