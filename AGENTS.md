# AGENTS.md

本文件面向在此模版上进行二次开发的开发者与 AI Agent，说明项目约定、常见任务的标准做法与验收清单。**修改代码前请先通读本文件。**

## 1. 项目速览

- 技术栈：Vue 3.5（`<script setup lang="ts">`）+ Vite 8 + TypeScript 6 + Naive UI 2.45 + Pinia 4 + Vue Router 4 + Axios + ECharts 6。
- 包管理器：npm。常用命令：`npm run dev`、`npm run type-check`、`npm run build`、`npm run preview`。
- 开发环境默认开启内置 Mock（`.env.development` 中 `VITE_USE_MOCK=true`），无需后端即可完整体验。
- 多租户：登录需选择租户（默认租户 `default`、演示租户 `demo`），租户编码随 token 与 `X-Tenant-Code` 请求头传递，Mock 按 `tenantId` 隔离用户 / 角色 / 字典数据。
- 演示账号：默认租户 `admin/admin123`（全部权限）、`operator/operator123`（部分权限）、`user/user123`（仅工作台）；演示租户 `admin/admin123`、`operator/operator123`（数据独立）。

## 2. 目录职责

| 目录 | 职责 |
| --- | --- |
| `src/api/modules/` | 接口函数（`*Api` / 语义化命名），一个业务模块一个文件，经 `src/api/index.ts` 统一导出 |
| `src/types/` | 全局类型（`user.ts` / `system.ts` / `dashboard.ts` / `api.ts` / `router.ts` / `vue-router.d.ts`） |
| `src/mock/` | 内存 Mock：`db.ts` 种子数据，`modules/` 路由处理器；仅通过 axios adapter 调用 |
| `src/router/routes/modules/` | 动态路由模块；`routes/index.ts` 聚合 `asyncRoutes` 与 `constantRoutes` |
| `src/stores/modules/` | `app`（主题 / 侧边栏）、`user`（登录态 / 权限）、`permission`（动态路由）、`tabs`（标签页缓存） |
| `src/views/` | 页面；页面私有组件放同目录 `components/` 下 |
| `src/components/` | 跨页面公共组件（自动全局注册） |
| `src/composables/` | 组合式函数（`useTable` / `usePermission`） |
| `src/utils/` | `request`（axios 实例）、`auth`、`storage`、`tree`、`format`、`validate`、`download` |

## 3. 硬性约定

1. **自动导入**：`vue` / `vue-router` / `pinia` 的 API 与 Naive UI 组件在 `.vue` 中自动导入，**不要**为 `ref`、`computed`、`onMounted`、`useRouter` 等重复写 import；但 `import type` 类型、`useMessage` / `useDialog` 等非组件 API、以及 **`h()` render 函数中用到的 Naive 组件（`NButton`、`NTag`、`NSwitch`、`NPopconfirm` 等）必须显式 import**。
2. **页面缓存**：需要 keep-alive 的页面必须写 `defineOptions({ name: 'Xxx' })`，且与路由 `name` 完全一致（如 `SystemUser` ↔ 路由 /system/user）。不匹配会导致缓存失效。
3. **路由 meta**：类型扩展在 `src/types/vue-router.d.ts`，支持 `title`、`icon`、`hidden`、`affix`、`keepAlive`、`roles`、`permission`、`alwaysShow`、`activeMenu`、`order`、`breadcrumb`。新增字段请同步更新该文件与 `AppRouteRecordRaw`（`src/types/router.ts`）。
4. **图标**：模板中一律使用 `<AppIcon name="..." :size="16" />`。新增图标必须先在 `src/components/AppIcon/icons.ts` 从 `@vicons/ionicons5` 导入并加入 `iconMap`，否则不会渲染。可用图标名以 `iconMap` 为准。
5. **请求**：业务代码统一通过 `src/api/modules/` 中的函数发起请求，禁止在页面里直接 `axios` / `fetch`。`request` 已解包 `data`，失败时拦截器已弹错，页面 `catch` 中一般只需留空注释，不要重复提示。
6. **提示与弹窗**：组件内使用 `useMessage()` / `useDialog()` / `useNotification()`；非组件上下文使用 `@/plugins/naive` 的离散 API。表格行内操作按钮的确认使用 `NPopconfirm`，全局确认（如退出登录）使用 `useDialog()`。
7. **样式**：主题色与文字 / 背景色使用 `src/assets/styles/variables.scss` 中的 CSS 变量（`--app-text`、`--app-text-secondary`、`--app-border`、`--app-card-bg`、`--app-tag-bg`、`--app-primary` 等），页面私有样式写在 `<style scoped lang="scss">`，避免硬编码亮色背景导致暗色主题异常。
8. **权限标识命名**：`模块:资源:动作`，如 `system:user:list|add|edit|delete|resetPwd`、`system:role:list|add|edit|delete|assign`、`system:menu:list|add|edit|delete`、`system:dict:list|add|edit|delete`、`dashboard:view`。新增权限需同步：路由 `meta.permission` → Mock 菜单 `db.ts` 的 `seedMenus`（菜单 / 按钮节点）→ 角色 `menuIds`（或真实后端菜单与角色配置）。`admin` 角色通过通配 `*:*:*` 放行，其他角色的权限由 `menuIds` 关联节点的 `permission` 汇总而来。
9. **HTTP 方法语义**：Mock 与 API 约定为 `GET` 查询、`POST` 新增、`PUT` 更新（含状态切换）、`DELETE` 删除；分页参数 `page` / `pageSize`，分页返回 `{ list, total }`。
10. **类型**：新增数据结构先在 `src/types/` 定义并在 `types/index.ts` 导出，禁止用 `any` 绕过类型检查；运行 `npm run type-check` 必须通过。
11. **版本号**：唯一来源为 `package.json` 的 `version`（由 `vite.config.ts` 注入全局常量 `__APP_VERSION__`），业务代码统一使用 `@/constants` 导出的 `APP_VERSION`，禁止硬编码版本号；发版时更新 `package.json` 的 `version` 并重新构建，新增展示位置同样引用 `APP_VERSION`。

## 4. 常见任务

### 4.1 新增一个业务页面（带菜单权限）

1. 在 `src/types/xxx.ts` 定义类型，并在 `src/types/index.ts` 中导出。
2. 在 `src/mock/db.ts` 的 `seedMenus` 中补充菜单 / 按钮节点（供「菜单管理」展示与「角色管理 → 分配权限」勾选）；前端实际可访问路由由 `asyncRoutes` 决定，Mock 菜单树不会自动注册路由。
3. 在 `src/router/routes/modules/` 新增或扩展路由模块（并在 `routes/index.ts` 的 `asyncRoutes` 中登记新模块）：

```ts
{
  path: 'order',
  name: 'BizOrder',
  component: () => import('@/views/biz/order/index.vue'),
  meta: { title: '订单管理', icon: 'DocumentTextOutline', permission: 'biz:order:list', keepAlive: true },
}
```

4. 编写页面 `src/views/biz/order/index.vue`，使用 `PageHeader` + `.filter-card` + `.table-card` 结构，设置 `defineOptions({ name: 'BizOrder' })`。
5. 给需要访问该页面的角色补充权限：Mock 中在 `db.ts` 的 `seedMenus` 增加对应权限节点，并把节点 id 加入目标角色的 `menuIds`（也可登录 admin 后在「角色管理 → 分配权限」中勾选）；真实后端在菜单 / 角色管理中配置。
6. 如果页面需要新图标，先在 `src/components/AppIcon/icons.ts` 注册。

### 4.2 新增一个标准 CRUD 模块

按「**类型 → Mock → API → 路由 → 页面 → 表单弹窗**」顺序，可参照 `system/dict`（最简单）与 `system/user`（含状态切换、角色选择、重置密码）：

1. **类型**（`src/types/xxx.ts`）：`Xxx`、`XxxQuery extends PageQuery`、`XxxPayload`，并在 `types/index.ts` 导出。
2. **Mock**（`src/mock/modules/xxx.ts`）：
   - 使用 `db` 内存数组和 `ok / fail / paginate / requireAuth / hasQueryValue` 等工具，业务异常抛出 `MockError`（见 `src/mock/utils.ts`、`types.ts`）；
   - 分页接口支持 `keyword`、`page`、`pageSize` 等查询参数；
   - 写业务校验（唯一性、内置数据保护等）并抛出 `MockError`；
   - 在 `src/mock/modules/index.ts` 的 `mockRoutes` 中聚合。
3. **API**（`src/api/modules/xxx.ts`）：如 `getXxxPage`、`getXxxDetail`、`createXxx`、`updateXxx`、`deleteXxx`，使用 `request.get/post/put/delete<T>`；在 `src/api/index.ts` 导出（可选）。
4. **路由**：参照 4.1，并在 Mock 菜单树中挂到对应目录下。
5. **列表页**：使用 `useTable` 管理查询 / 分页 / 加载：

```ts
const { loading, list, query, pagination, fetchData, search, reset } = useTable<Xxx, XxxQuery>(
  getXxxPage,
  { keyword: '', status: null },
)
```

   - 表格使用 `<n-data-table remote :loading="loading" :columns="columns" :data="list" :row-key="rowKey" :pagination="pagination" />`；
   - 行操作按钮按权限用 `hasPermission('biz:order:edit')` 或 `v-permission` 控制；删除 / 重置类操作使用 `NPopconfirm`；
   - 容器结构：`PageHeader` → `.filter-card`（`n-form.filter-form inline`）→ `.table-card`（`.table-toolbar` + `n-data-table`）。
6. **表单弹窗**：放在页面目录 `components/XxxFormModal.vue`，约定：

```ts
const props = defineProps<{ record: Xxx | null }>()
const show = defineModel<boolean>('show', { default: false })
const emit = defineEmits<{ success: [] }>()
```

   - 使用 `n-modal preset="card" :mask-closable="false"` + `n-form` + `FormRules`；
   - 监听 `show` 打开时回填表单并 `formRef.value?.restoreValidation()`；
   - 提交成功后 `show.value = false` 并 `emit('success')`，父页面 `@success="fetchData"` 刷新列表；
   - 校验正则优先使用 `@/constants` 的 `REGEX`。

### 4.3 仅新增接口（不涉及新菜单）

1. `src/types/` 定义入参 / 出参类型；
2. `src/api/modules/` 增加请求函数；
3. `src/mock/modules/` 增加对应 `MockRoute`（方法 + 路径 + 处理函数）并注册到 `modules/index.ts`；
4. 注意 Mock 的 `matchRoute` 按路径段数量精确匹配，动态参数以 `:id` 形式书写。

### 4.4 修改登录 / 权限逻辑

- 多租户：登录入参含 `tenantCode`（`GET /auth/tenants` 获取启用租户）；`src/utils/auth.ts` 维护 `token` 与最近一次 `tenantCode` 的存储；`src/utils/request.ts` 自动附带 `X-Tenant-Code`；`userStore.userInfo` 含 `tenantId / tenantCode / tenantName`；Mock 中所有租户级数据（用户 / 角色 / 字典）必须带 `tenantId` 并按 `requireAuth(ctx).tenantId` 过滤，菜单为平台级共享配置；内置 `admin` 账号与 `admin` 角色按租户分别保护；
- 路由过滤：`src/stores/modules/permission.ts` 的 `canAccessRoute` / `filterAsyncRoutes`；
- 动态路由注册与登录态校验：`src/router/guard.ts`；404 兜底路由静态注册在 `src/router/routes/index.ts`，守卫注册完动态路由后会按原地址重新匹配；
- 登录 / 用户信息 / 退出：`src/stores/modules/user.ts` 与 `src/api/modules/auth.ts`；
- 按钮指令：`src/directives/permission.ts`、`src/directives/role.ts`（无权限时移除元素）。

## 5. 验证清单（提交前必做）

1. `npm run type-check` 无错误；
2. `npm run build` 构建成功；
3. `npm run dev` 启动后分别用 `admin`、`operator`、`user` 登录检查：
   - 侧边栏菜单与角色权限一致，直接访问无权限路由不会越权展示；
   - 新增 / 编辑 / 删除 / 状态切换 / 分页查询正常，删除后列表刷新且分页回退正确；
   - 浏览器控制台无报错；
4. 切换亮 / 暗主题，确认新页面文字、边框、背景使用 CSS 变量、对比度正常；
5. 若改动设计到路由 name / `defineOptions`，验证标签页刷新、关闭、缓存行为正常。

## 6. 禁止与注意事项

- **不要提交** `node_modules`、`dist`、`.env.*.local`、`*.tsbuildinfo`；`src/types/auto-imports.d.ts` 与 `src/types/components.d.ts` 由插件生成但需保留在仓库中，插件配置变动后重新生成再提交。
- **不要手动修改**生成文件中的内容；如需新的自动导入，修改 `vite.config.ts` 配置。
- **不要绕过** `request` 直接发请求，也不要在页面中重复处理已由拦截器处理的错误提示。
- **不要删除** `src/mock/db.ts` 的内置保护规则：内置 `admin` 用户（id=1）不可禁用 / 删除、当前登录用户不可禁用 / 删除、内置 `admin` 角色（id=1）不可修改权限 / 删除 / 禁用、角色被用户占用不可删除、菜单存在子节点不可删除。
- **不要**在模板里直接使用未注册的图标名，或硬编码 `#fff` / `#000` 作为卡片 / 文本背景色（暗色主题会失效）。
- 角色权限树回填时只传叶子节点 id（父级半选由 `n-tree` 自动推导），保存时提交 `checkedKeys + halfCheckedKeys`；不要直接把所有父节点 id 传入 `checked-keys`。
- 路由 `meta.keepAlive` 页面的组件 `name` 必须与路由 `name` 一致，否则缓存不生效。
- 涉及真实后端时，保持 Mock 与真实接口的 URL、方法、字段、错误码一致，避免切换 `VITE_USE_MOCK=false` 后页面报错。

## 7. 关键文件索引

- 全局样式与 CSS 变量：`src/assets/styles/variables.scss`、`src/assets/styles/index.scss`
- 请求封装与拦截器：`src/utils/request.ts`
- 路由与守卫：`src/router/guard.ts`、`src/router/routes/index.ts`
- 权限 store 与指令：`src/stores/modules/user.ts`、`src/stores/modules/permission.ts`、`src/directives/`
- 列表 hook 与权限 hook：`src/composables/useTable.ts`、`src/composables/usePermission.ts`
- Mock 数据与工具：`src/mock/db.ts`、`src/mock/utils.ts`、`src/mock/types.ts`
- 布局与标签页：`src/layouts/BasicLayout/`
- 主题覆盖：`src/config/theme.ts`、`src/plugins/naive.ts`
- 图标白名单：`src/components/AppIcon/icons.ts`
- 版本号：`package.json`（version）、`vite.config.ts`（define 注入）、`src/constants/app.ts`（APP_VERSION）、侧边栏底部与登录页
