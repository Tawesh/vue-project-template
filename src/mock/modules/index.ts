import type { MockRoute } from '../types'
import { authRoutes } from './auth'
import { dashboardRoutes } from './dashboard'
import { dictRoutes } from './dict'
import { menuRoutes } from './menu'
import { roleRoutes } from './role'
import { userRoutes } from './user'

/** 全部 Mock 路由：新增模块时在此聚合 */
export const mockRoutes: MockRoute[] = [
  ...authRoutes,
  ...dashboardRoutes,
  ...userRoutes,
  ...roleRoutes,
  ...menuRoutes,
  ...dictRoutes,
]
