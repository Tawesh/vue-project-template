import dayjs from 'dayjs'
import type { PageResult } from '@/types'
import type { MockContext, MockResult } from './types'
import { MockError } from './types'
import { db, type MockUser } from './db'

export function ok<T>(data: T, message = '操作成功'): MockResult {
  return { code: 200, message, data }
}

export function fail(message: string, code = 400): MockResult {
  return { code, message }
}

export function nowText(): string {
  return dayjs().format('YYYY-MM-DD HH:mm:ss')
}

export interface MockTokenPayload {
  tenantId: number
  userId: number
}

/** token 格式：mock-token.<tenantId>.<userId>.<random>，租户上下文随 token 传递 */
export function tokenFor(tenantId: number, userId: number): string {
  return 'mock-token.' + tenantId + '.' + userId + '.' + Math.random().toString(36).slice(2, 12)
}

export function parseToken(token: string): MockTokenPayload | null {
  const matched = /^mock-token\.(\d+)\.(\d+)\./.exec(token)
  if (!matched?.[1] || !matched[2]) return null
  return { tenantId: Number(matched[1]), userId: Number(matched[2]) }
}

/** 校验登录态与租户状态，失败抛出 MockError(401)，由 dispatcher 统一转为业务错误响应 */
export function requireAuth(ctx: MockContext): MockUser {
  const payload = parseToken(ctx.token)
  const tenant = payload
    ? db.tenants.find((item) => item.id === payload.tenantId && item.status === 1)
    : undefined
  if (!payload || !tenant) {
    throw new MockError('登录状态已失效，请重新登录', 401)
  }
  const user = db.users.find(
    (item) => item.id === payload.userId && item.tenantId === payload.tenantId,
  )
  if (!user) {
    throw new MockError('登录状态已失效，请重新登录', 401)
  }
  return user
}

/** 通用分页 */
export function paginate<T>(list: T[], query: Record<string, any>): PageResult<T> {
  const page = Math.max(1, Number(query.page) || 1)
  const pageSize = Math.max(1, Number(query.pageSize) || 10)
  const start = (page - 1) * pageSize
  return {
    list: list.slice(start, start + pageSize),
    total: list.length,
    page,
    pageSize,
  }
}

/** 判断查询条件是否生效（null / undefined / '' 均视为未传） */
export function hasQueryValue(value: unknown): boolean {
  return value !== undefined && value !== null && value !== ''
}

export function toArray<T>(value: T | T[] | undefined | null): T[] {
  if (value === undefined || value === null) return []
  return Array.isArray(value) ? value : [value]
}
