import dayjs from 'dayjs'
import type { DashboardOverview } from '@/types'
import type { MockRoute } from '../types'
import { ok, requireAuth } from '../utils'

export const dashboardRoutes: MockRoute[] = [
  {
    method: 'get',
    url: '/dashboard/overview',
    handler: (ctx) => {
      requireAuth(ctx)
      const today = dayjs()
      const dates = Array.from({ length: 7 }, (_, index) =>
        today.subtract(6 - index, 'day').format('MM-DD'),
      )
      const overview: DashboardOverview = {
        stats: [
          { key: 'users', title: '用户总数', value: '12,860', delta: 12.5, icon: 'PeopleOutline', color: '#2563eb' },
          { key: 'visits', title: '今日访问', value: '3,268', delta: 8.2, icon: 'EyeOutline', color: '#0ea5e9' },
          { key: 'orders', title: '订单数量', value: '1,684', delta: -2.4, icon: 'CartOutline', color: '#f59e0b' },
          { key: 'sales', title: '本月销售额', value: '¥86,520', delta: 15.8, icon: 'WalletOutline', color: '#16a34a' },
        ],
        visitTrend: {
          dates,
          visits: [2180, 2640, 2390, 3120, 2860, 3580, 3268],
          orders: [860, 980, 910, 1240, 1120, 1420, 1284],
        },
        sources: [
          { name: '直接访问', value: 3350 },
          { name: '搜索引擎', value: 4680 },
          { name: '社交媒体', value: 1820 },
          { name: '外部链接', value: 980 },
        ],
        activities: [
          { id: 1, title: '管理员 更新了角色「运营人员」的权限配置', time: today.subtract(12, 'minute').format('YYYY-MM-DD HH:mm'), type: 'info' },
          { id: 2, title: '新用户「孙鹏」完成注册并分配角色「运营人员」', time: today.subtract(1, 'hour').format('YYYY-MM-DD HH:mm'), type: 'success' },
          { id: 3, title: '数据字典「支付方式」被停用', time: today.subtract(3, 'hour').format('YYYY-MM-DD HH:mm'), type: 'warning' },
          { id: 4, title: '用户「吴昊」连续 30 天未登录，账号已自动停用', time: today.subtract(1, 'day').format('YYYY-MM-DD HH:mm'), type: 'info' },
          { id: 5, title: '系统于凌晨 02:00 完成例行数据备份', time: today.subtract(1, 'day').format('YYYY-MM-DD HH:mm'), type: 'info' },
        ],
        todos: [
          { id: 1, title: '审核新注册用户的角色分配申请', done: false, time: '今天 18:00 前' },
          { id: 2, title: '完善字典「订单状态」的枚举值', done: false, time: '本周内' },
          { id: 3, title: '整理运营人员角色权限清单', done: true, time: '已完成' },
          { id: 4, title: '检查菜单管理中按钮权限标识命名', done: false, time: '本周内' },
        ],
      }
      return ok(overview)
    },
  },
]
