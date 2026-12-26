import type { CommonStatus } from './user'

export interface SysRole {
  id: number
  /** 所属租户 */
  tenantId: number
  name: string
  code: string
  description: string
  sort: number
  status: CommonStatus
  menuIds: number[]
  createTime: string
}

export interface RoleQuery {
  keyword?: string
  status?: CommonStatus | null
}

export interface RolePayload {
  name: string
  code: string
  description: string
  sort: number
  status: CommonStatus
}

export type MenuType = 'directory' | 'menu' | 'button'

export interface SysMenu {
  id: number
  parentId: number
  name: string
  type: MenuType
  path?: string
  component?: string
  icon?: string
  permission?: string
  sort: number
  visible: boolean
  status: CommonStatus
  createTime: string
  children?: SysMenu[]
}

export interface MenuPayload {
  parentId: number
  name: string
  type: MenuType
  path?: string
  component?: string
  icon?: string
  permission?: string
  sort: number
  visible: boolean
  status: CommonStatus
}

export interface SysDict {
  id: number
  /** 所属租户 */
  tenantId: number
  dictName: string
  dictType: string
  status: CommonStatus
  remark: string
  createTime: string
}

export interface DictQuery {
  keyword?: string
  status?: CommonStatus | null
}

export interface DictPayload {
  dictName: string
  dictType: string
  status: CommonStatus
  remark: string
}
