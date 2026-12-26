import type { CommonStatus, SysUser } from '@/types'
import { db, nextId, type MockUser } from '../db'
import type { MockContext, MockRoute } from '../types'
import { fail, hasQueryValue, nowText, ok, paginate, requireAuth } from '../utils'

/** 内置管理员账号（每个租户的 admin 账号不可改名、禁用、删除） */
function isBuiltInAdmin(user: MockUser): boolean {
  return user.username === 'admin'
}

/** 剔除密码并补充角色名称 */
function toSysUser(user: MockUser): SysUser {
  const { password: _password, ...rest } = user
  return {
    ...rest,
    roleNames: db.roles
      .filter((role) => role.tenantId === user.tenantId && user.roleIds.includes(role.id))
      .map((role) => role.name),
  }
}

function findUser(ctx: MockContext, tenantId: number): MockUser | undefined {
  const id = Number(ctx.params.id)
  return db.users.find((item) => item.id === id && item.tenantId === tenantId)
}

export const userRoutes: MockRoute[] = [
  // 用户分页列表（仅当前租户）
  {
    method: 'get',
    url: '/system/users',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const { keyword, status, roleId } = ctx.query
      let list = db.users.filter((item) => item.tenantId === current.tenantId)

      if (hasQueryValue(keyword)) {
        const kw = String(keyword).trim().toLowerCase()
        list = list.filter((item) =>
          [item.username, item.nickname, item.phone, item.email].some((field) =>
            field.toLowerCase().includes(kw),
          ),
        )
      }
      if (hasQueryValue(status)) {
        list = list.filter((item) => item.status === Number(status))
      }
      if (hasQueryValue(roleId)) {
        list = list.filter((item) => item.roleIds.includes(Number(roleId)))
      }

      const result = paginate(list, ctx.query)
      return ok({ ...result, list: result.list.map(toSysUser) })
    },
  },
  // 新增用户
  {
    method: 'post',
    url: '/system/users',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const body = ctx.body
      if (
        db.users.some(
          (item) => item.tenantId === current.tenantId && item.username === body.username,
        )
      ) {
        return fail('用户名已存在')
      }
      const user: MockUser = {
        id: nextId('user'),
        tenantId: current.tenantId,
        username: body.username,
        nickname: body.nickname,
        password: body.password || '123456',
        email: body.email || '',
        phone: body.phone || '',
        status: (body.status ?? 1) as CommonStatus,
        roleIds: Array.isArray(body.roleIds) ? body.roleIds : [],
        remark: body.remark || '',
        createTime: nowText(),
      }
      db.users.push(user)
      return ok(toSysUser(user), '新增成功')
    },
  },
  // 编辑用户
  {
    method: 'put',
    url: '/system/users/:id',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const user = findUser(ctx, current.tenantId)
      if (!user) return fail('用户不存在', 404)
      const body = ctx.body
      if (body.username && body.username !== user.username) {
        if (isBuiltInAdmin(user)) return fail('内置管理员用户名不允许修改')
        if (
          db.users.some(
            (item) =>
              item.tenantId === current.tenantId &&
              item.id !== user.id &&
              item.username === body.username,
          )
        ) {
          return fail('用户名已存在')
        }
        user.username = body.username
      }
      if (body.status === 0 && isBuiltInAdmin(user)) return fail('内置管理员账号不允许禁用')
      if (body.nickname !== undefined) user.nickname = body.nickname
      if (body.email !== undefined) user.email = body.email
      if (body.phone !== undefined) user.phone = body.phone
      if (body.roleIds !== undefined) user.roleIds = body.roleIds
      if (body.remark !== undefined) user.remark = body.remark
      if (body.status !== undefined) user.status = body.status
      return ok(toSysUser(user), '保存成功')
    },
  },
  // 删除用户
  {
    method: 'delete',
    url: '/system/users/:id',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const user = findUser(ctx, current.tenantId)
      if (!user) return fail('用户不存在', 404)
      if (isBuiltInAdmin(user)) return fail('内置管理员账号不允许删除')
      if (user.id === current.id) return fail('不能删除当前登录账号')
      db.users = db.users.filter((item) => item.id !== user.id)
      return ok(null, '删除成功')
    },
  },
  // 修改用户状态
  {
    method: 'put',
    url: '/system/users/:id/status',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const user = findUser(ctx, current.tenantId)
      if (!user) return fail('用户不存在', 404)
      const status = Number(ctx.body.status) as CommonStatus
      if (isBuiltInAdmin(user) && status === 0) return fail('内置管理员账号不允许禁用')
      if (user.id === current.id && status === 0) return fail('不能禁用当前登录账号')
      user.status = status
      return ok(toSysUser(user), status === 1 ? '已启用' : '已禁用')
    },
  },
  // 重置密码
  {
    method: 'put',
    url: '/system/users/:id/password',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const user = findUser(ctx, current.tenantId)
      if (!user) return fail('用户不存在', 404)
      user.password = '123456'
      return ok({ password: '123456' }, '密码已重置为 123456')
    },
  },
]
