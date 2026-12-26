import type { SysRole } from '@/types'
import { db, nextId } from '../db'
import type { MockContext, MockRoute } from '../types'
import { fail, hasQueryValue, nowText, ok, paginate, requireAuth } from '../utils'

/** 内置超级管理员角色（code=admin）不可改权限、改编码、禁用、删除 */
function isBuiltInAdminRole(role: SysRole): boolean {
  return role.code === 'admin'
}

function findRole(ctx: MockContext, tenantId: number): SysRole | undefined {
  const id = Number(ctx.params.id)
  return db.roles.find((item) => item.id === id && item.tenantId === tenantId)
}

export const roleRoutes: MockRoute[] = [
  // 全部启用角色（用于下拉选择，仅当前租户）
  {
    method: 'get',
    url: '/system/roles/all',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const list = db.roles
        .filter((role) => role.tenantId === current.tenantId && role.status === 1)
        .sort((a, b) => a.sort - b.sort)
      return ok(list)
    },
  },
  // 角色分页列表
  {
    method: 'get',
    url: '/system/roles',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const { keyword, status } = ctx.query
      let list = db.roles
        .filter((role) => role.tenantId === current.tenantId)
        .sort((a, b) => a.sort - b.sort)

      if (hasQueryValue(keyword)) {
        const kw = String(keyword).trim().toLowerCase()
        list = list.filter((item) =>
          [item.name, item.code, item.description].some((field) => field.toLowerCase().includes(kw)),
        )
      }
      if (hasQueryValue(status)) {
        list = list.filter((item) => item.status === Number(status))
      }

      return ok(paginate(list, ctx.query))
    },
  },
  // 新增角色
  {
    method: 'post',
    url: '/system/roles',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const body = ctx.body
      const sameTenant = db.roles.filter((item) => item.tenantId === current.tenantId)
      if (sameTenant.some((item) => item.code === body.code)) return fail('角色编码已存在')
      if (sameTenant.some((item) => item.name === body.name)) return fail('角色名称已存在')
      const role: SysRole = {
        id: nextId('role'),
        tenantId: current.tenantId,
        name: body.name,
        code: body.code,
        description: body.description || '',
        sort: Number(body.sort) || 0,
        status: body.status ?? 1,
        menuIds: Array.isArray(body.menuIds) ? body.menuIds : [],
        createTime: nowText(),
      }
      db.roles.push(role)
      return ok(role, '新增成功')
    },
  },
  // 编辑角色
  {
    method: 'put',
    url: '/system/roles/:id/permissions',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const role = findRole(ctx, current.tenantId)
      if (!role) return fail('角色不存在', 404)
      if (isBuiltInAdminRole(role)) return fail('内置超级管理员角色权限不可修改')
      role.menuIds = Array.isArray(ctx.body.menuIds) ? ctx.body.menuIds : []
      return ok(role, '权限分配成功')
    },
  },
  {
    method: 'put',
    url: '/system/roles/:id',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const role = findRole(ctx, current.tenantId)
      if (!role) return fail('角色不存在', 404)
      const body = ctx.body
      const sameTenant = db.roles.filter((item) => item.tenantId === current.tenantId)
      if (body.code && body.code !== role.code) {
        if (isBuiltInAdminRole(role)) return fail('内置角色编码不允许修改')
        if (sameTenant.some((item) => item.id !== role.id && item.code === body.code)) {
          return fail('角色编码已存在')
        }
        role.code = body.code
      }
      if (body.name && body.name !== role.name) {
        if (sameTenant.some((item) => item.id !== role.id && item.name === body.name)) {
          return fail('角色名称已存在')
        }
        role.name = body.name
      }
      if (body.status === 0 && isBuiltInAdminRole(role)) return fail('内置超级管理员角色不允许禁用')
      if (body.description !== undefined) role.description = body.description
      if (body.sort !== undefined) role.sort = Number(body.sort) || 0
      if (body.status !== undefined) role.status = body.status
      return ok(role, '保存成功')
    },
  },
  // 删除角色
  {
    method: 'delete',
    url: '/system/roles/:id',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const role = findRole(ctx, current.tenantId)
      if (!role) return fail('角色不存在', 404)
      if (isBuiltInAdminRole(role)) return fail('内置超级管理员角色不允许删除')
      const used = db.users.some(
        (user) => user.tenantId === current.tenantId && user.roleIds.includes(role.id),
      )
      if (used) return fail('该角色已分配给用户，请先解除关联')
      db.roles = db.roles.filter((item) => item.id !== role.id)
      return ok(null, '删除成功')
    },
  },
]
