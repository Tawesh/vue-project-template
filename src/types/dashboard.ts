export interface DashboardStat {
  key: string
  title: string
  value: string
  delta: number
  icon: string
  color: string
}

export interface VisitTrend {
  dates: string[]
  visits: number[]
  orders: number[]
}

export interface SourceItem {
  name: string
  value: number
}

export interface ActivityItem {
  id: number
  title: string
  time: string
  type: 'info' | 'success' | 'warning'
}

export interface TodoItem {
  id: number
  title: string
  done: boolean
  time: string
}

export interface DashboardOverview {
  stats: DashboardStat[]
  visitTrend: VisitTrend
  sources: SourceItem[]
  activities: ActivityItem[]
  todos: TodoItem[]
}
