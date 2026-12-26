import type { TenantOption, UserInfo } from '@/types'
import { db, type MockUser } from '../db'
import type { MockRoute } from '../types'
import { fail, nowText, ok, requireAuth, tokenFor } from '../utils'

/** 根据用户与角色计算登录用户信息（角色编码 + 权限标识集合） */
export function buildUserInfo(user: MockUser): UserInfo {
  const roles = db.roles.filter(
    (role) => role.tenantId === user.tenantId && user.roleIds.includes(role.id) && role.status === 1,
  )
  const roleCodes = roles.map((role) => role.code)

  let permissions: string[]
  if (roleCodes.includes('admin')) {
    // 超级管理员拥有通配权限
    permissions = ['*:*:*']
  } else {
    const menuIds = new Set(roles.flatMap((role) => role.menuIds))
    permissions = Array.from(
      new Set(
        db.menus
          .filter((menu) => menuIds.has(menu.id) && menu.permission && menu.status === 1)
          .map((menu) => menu.permission as string),
      ),
    )
  }

  const tenant = db.tenants.find((item) => item.id === user.tenantId)

  return {
    id: user.id,
    tenantId: user.tenantId,
    tenantCode: tenant?.code ?? '',
    tenantName: tenant?.name ?? '',
    username: user.username,
    nickname: user.nickname,
    avatar: '',
    email: user.email,
    phone: user.phone,
    roles: roleCodes,
    permissions,
  }
}

export const authRoutes: MockRoute[] = [
  // 可用租户列表（登录页租户选择）
  {
    method: 'get',
    url: '/auth/tenants',
    handler: () => {
      const list: TenantOption[] = db.tenants
        .filter((item) => item.status === 1)
        .map((item) => ({ id: item.id, code: item.code, name: item.name }))
      return ok(list)
    },
  },
  // 登录：按「租户编码 + 用户名」定位账号
  {
    method: 'post',
    url: '/auth/login',
    handler: (ctx) => {
      const { tenantCode, username, password } = ctx.body
      if (!tenantCode || !username || !password) return fail('请选择租户并输入用户名和密码')
      const tenant = db.tenants.find((item) => item.code === tenantCode)
      if (!tenant) return fail('租户不存在，请检查租户编码')
      if (tenant.status !== 1) return fail('租户已停用，请联系平台管理员')
      const user = db.users.find(
        (item) => item.tenantId === tenant.id && item.username === username,
      )
      if (!user || user.password !== password) return fail('用户名或密码错误')
      if (user.status !== 1) return fail('账号已被禁用，请联系管理员')
      user.lastLoginTime = nowText()
      return ok({ token: tokenFor(tenant.id, user.id) }, '登录成功')
    },
  },
  // 退出登录
  {
    method: 'post',
    url: '/auth/logout',
    handler: () => ok(null, '退出成功'),
  },
  // 获取当前登录用户信息
  {
    method: 'get',
    url: '/auth/userinfo',
    handler: (ctx) => {
      const user = requireAuth(ctx)
      return ok(buildUserInfo(user))
    },
  },
  // 更新个人资料
  {
    method: 'put',
    url: '/auth/profile',
    handler: (ctx) => {
      const user = requireAuth(ctx)
      const { nickname, email, phone } = ctx.body
      if (!nickname) return fail('昵称不能为空')
      user.nickname = nickname
      if (email !== undefined) user.email = email
      if (phone !== undefined) user.phone = phone
      return ok(buildUserInfo(user), '资料已更新')
    },
  },
  // 修改个人密码
  {
    method: 'put',
    url: '/auth/password',
    handler: (ctx) => {
      const user = requireAuth(ctx)
      const { oldPassword, newPassword } = ctx.body
      if (user.password !== oldPassword) return fail('原密码不正确')
      if (!newPassword || String(newPassword).length < 6) return fail('新密码长度不能少于 6 位')
      user.password = newPassword
      return ok(null, '密码修改成功，请重新登录')
    },
  },
]
