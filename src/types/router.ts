import type {
  RouteComponent,
  RouteMeta,
  RouteRecordName,
  RouteRecordRedirectOption,
} from 'vue-router'

type Lazy<T> = () => Promise<T>

/** 应用路由类型：在 vue-router 路由基础上允许递归 children 与自定义 meta */
export interface AppRouteRecordRaw {
  path: string
  name?: RouteRecordName
  component?: RouteComponent | Lazy<unknown>
  components?: Record<string, RouteComponent | Lazy<unknown>>
  redirect?: RouteRecordRedirectOption
  props?: boolean | Record<string, unknown>
  alias?: string | string[]
  children?: AppRouteRecordRaw[]
  meta?: RouteMeta
}
