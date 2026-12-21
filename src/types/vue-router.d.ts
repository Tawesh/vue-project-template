import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    /** 菜单、标签页、面包屑、浏览器标题显示的标题 */
    title?: string
    /** 菜单图标（对应 src/components/AppIcon/icons.ts 中注册的图标名） */
    icon?: string
    /** 是否在侧边栏隐藏 */
    hidden?: boolean
    /** 是否固定在标签页（不可关闭） */
    affix?: boolean
    /** 是否开启 keep-alive 缓存（页面组件 name 需与路由 name 一致） */
    keepAlive?: boolean
    /** 允许访问的角色编码列表，不配置则不限制 */
    roles?: string[]
    /** 访问该路由所需权限标识，不配置则不限制 */
    permission?: string
    /** 只有一个子路由时是否仍显示父级菜单 */
    alwaysShow?: boolean
    /** 高亮指定菜单路径（详情页等隐藏路由使用） */
    activeMenu?: string
    /** 菜单排序，越小越靠前 */
    order?: number
    /** 是否在面包屑中显示，默认 true */
    breadcrumb?: boolean
  }
}

export {}
