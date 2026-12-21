import { request } from '@/utils/request'
import type { DashboardOverview } from '@/types'

/** 工作台概览数据 */
export function getDashboardOverview(): Promise<DashboardOverview> {
  return request.get<DashboardOverview>('/dashboard/overview')
}
