import { request } from '@/utils/request'
import type { DictPayload, DictQuery, PageQuery, PageResult, SysDict } from '@/types'

/** 字典分页列表 */
export function getDictPage(params: DictQuery & PageQuery): Promise<PageResult<SysDict>> {
  return request.get<PageResult<SysDict>>('/system/dicts', { params })
}

/** 新增字典 */
export function createDict(data: DictPayload): Promise<SysDict> {
  return request.post<SysDict>('/system/dicts', data)
}

/** 编辑字典 */
export function updateDict(id: number, data: Partial<DictPayload>): Promise<SysDict> {
  return request.put<SysDict>('/system/dicts/' + id, data)
}

/** 删除字典 */
export function deleteDict(id: number): Promise<void> {
  return request.delete<void>('/system/dicts/' + id)
}
