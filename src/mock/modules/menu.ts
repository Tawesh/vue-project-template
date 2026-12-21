import type { SysMenu } from '@/types'
import { listToTree } from '@/utils/tree'
import { db, nextId } from '../db'
import type { MockContext, MockRoute } from '../types'
import { fail, nowText, ok, requireAuth } from '../utils'

function findMenu(ctx: MockContext): SysMenu | undefined {
  const id = Number(ctx.params.id)
  return db.menus.find((item) => item.id === id)
}

/** 判断 candidateId 是否为 menuId 的后代（避免把父级拖到自己子级下） */
function isDescendant(menuId: number, candidateId: number): boolean {
  let current = db.menus.find((item) => item.id === candidateId)
  while (current && current.parentId !== 0) {
    if (current.parentId === menuId) return true
    current = db.menus.find((item) => item.id === current!.parentId)
  }
  return false
}

export const menuRoutes: MockRoute[] = [
  // 菜单树（目录 + 菜单 + 按钮，用于菜单管理表格与角色授权树）
  {
    method: 'get',
    url: '/system/menus',
    handler: (ctx) => {
      requireAuth(ctx)
      const sorted = [...db.menus].sort((a, b) => a.sort - b.sort || a.id - b.id)
      return ok(listToTree(sorted))
    },
  },
  // 新增菜单
  {
    method: 'post',
    url: '/system/menus',
    handler: (ctx) => {
      requireAuth(ctx)
      const body = ctx.body
      if (!body.name) return fail('菜单名称不能为空')
      const parentId = Number(body.parentId) || 0
      if (parentId !== 0) {
        const parent = db.menus.find((item) => item.id === parentId)
        if (!parent) return fail('上级菜单不存在')
        if (parent.type === 'button') return fail('按钮下不能新增子节点')
      }
      const menu: SysMenu = {
        id: nextId('menu'),
        parentId,
        name: body.name,
        type: body.type || 'menu',
        path: body.path || '',
        component: body.component || '',
        icon: body.icon || '',
        permission: body.permission || '',
        sort: Number(body.sort) || 0,
        visible: body.visible ?? true,
        status: body.status ?? 1,
        createTime: nowText(),
      }
      db.menus.push(menu)
      return ok(menu, '新增成功')
    },
  },
  // 编辑菜单
  {
    method: 'put',
    url: '/system/menus/:id',
    handler: (ctx) => {
      requireAuth(ctx)
      const menu = findMenu(ctx)
      if (!menu) return fail('菜单不存在', 404)
      const body = ctx.body
      const parentId = body.parentId !== undefined ? Number(body.parentId) : menu.parentId
      if (parentId === menu.id) return fail('上级菜单不能选择自身')
      if (parentId !== 0) {
        const parent = db.menus.find((item) => item.id === parentId)
        if (!parent) return fail('上级菜单不存在')
        if (parent.type === 'button') return fail('按钮下不能挂载子节点')
        if (isDescendant(menu.id, parentId)) return fail('上级菜单不能选择自身的子节点')
      }
      if (body.name !== undefined) menu.name = body.name
      if (body.type !== undefined) menu.type = body.type
      if (body.parentId !== undefined) menu.parentId = parentId
      if (body.path !== undefined) menu.path = body.path
      if (body.component !== undefined) menu.component = body.component
      if (body.icon !== undefined) menu.icon = body.icon
      if (body.permission !== undefined) menu.permission = body.permission
      if (body.sort !== undefined) menu.sort = Number(body.sort) || 0
      if (body.visible !== undefined) menu.visible = body.visible
      if (body.status !== undefined) menu.status = body.status
      return ok(menu, '保存成功')
    },
  },
  // 删除菜单
  {
    method: 'delete',
    url: '/system/menus/:id',
    handler: (ctx) => {
      requireAuth(ctx)
      const menu = findMenu(ctx)
      if (!menu) return fail('菜单不存在', 404)
      if (db.menus.some((item) => item.parentId === menu.id)) {
        return fail('存在子节点，请先删除子节点')
      }
      if (menu.id === 1) return fail('内置工作台菜单不允许删除')
      db.menus = db.menus.filter((item) => item.id !== menu.id)
      // 同步清理角色上已分配的菜单 id
      db.roles.forEach((role) => {
        role.menuIds = role.menuIds.filter((id) => id !== menu.id)
      })
      return ok(null, '删除成功')
    },
  },
]
