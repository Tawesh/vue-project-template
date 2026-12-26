import type { SysDict } from '@/types'
import { db, nextId } from '../db'
import type { MockContext, MockRoute } from '../types'
import { fail, hasQueryValue, nowText, ok, paginate, requireAuth } from '../utils'

function findDict(ctx: MockContext, tenantId: number): SysDict | undefined {
  const id = Number(ctx.params.id)
  return db.dicts.find((item) => item.id === id && item.tenantId === tenantId)
}

export const dictRoutes: MockRoute[] = [
  {
    method: 'get',
    url: '/system/dicts',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const { keyword, status } = ctx.query
      let list = db.dicts
        .filter((item) => item.tenantId === current.tenantId)
        .sort((a, b) => a.id - b.id)
      if (hasQueryValue(keyword)) {
        const kw = String(keyword).trim().toLowerCase()
        list = list.filter((item) =>
          [item.dictName, item.dictType, item.remark].some((field) =>
            field.toLowerCase().includes(kw),
          ),
        )
      }
      if (hasQueryValue(status)) {
        list = list.filter((item) => item.status === Number(status))
      }
      return ok(paginate(list, ctx.query))
    },
  },
  {
    method: 'post',
    url: '/system/dicts',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const body = ctx.body
      if (
        db.dicts.some(
          (item) => item.tenantId === current.tenantId && item.dictType === body.dictType,
        )
      ) {
        return fail('字典类型已存在')
      }
      const dict: SysDict = {
        id: nextId('dict'),
        tenantId: current.tenantId,
        dictName: body.dictName,
        dictType: body.dictType,
        status: body.status ?? 1,
        remark: body.remark || '',
        createTime: nowText(),
      }
      db.dicts.push(dict)
      return ok(dict, '新增成功')
    },
  },
  {
    method: 'put',
    url: '/system/dicts/:id',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const dict = findDict(ctx, current.tenantId)
      if (!dict) return fail('字典不存在', 404)
      const body = ctx.body
      if (body.dictType && body.dictType !== dict.dictType) {
        if (
          db.dicts.some(
            (item) =>
              item.tenantId === current.tenantId &&
              item.id !== dict.id &&
              item.dictType === body.dictType,
          )
        ) {
          return fail('字典类型已存在')
        }
        dict.dictType = body.dictType
      }
      if (body.dictName !== undefined) dict.dictName = body.dictName
      if (body.status !== undefined) dict.status = body.status
      if (body.remark !== undefined) dict.remark = body.remark
      return ok(dict, '保存成功')
    },
  },
  {
    method: 'delete',
    url: '/system/dicts/:id',
    handler: (ctx) => {
      const current = requireAuth(ctx)
      const dict = findDict(ctx, current.tenantId)
      if (!dict) return fail('字典不存在', 404)
      db.dicts = db.dicts.filter((item) => item.id !== dict.id)
      return ok(null, '删除成功')
    },
  },
]
