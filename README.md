# Vue Admin Template

基于 **Vue 3 + Vite + TypeScript + Naive UI** 的企业级中后台管理模版。内置登录鉴权、角色 / 菜单 / 按钮三级权限、动态路由、标签页、主题切换、Mock 适配器与完整的系统管理 CRUD 示例，定位为「拉下来即可二次开发」的后台底座。

## 功能特性

- **多租户登录**：登录页选择所属租户，token 携带租户上下文，请求头自动附带 `X-Tenant-Code`，Mock 按租户隔离用户 / 角色 / 字典数据
- **权限体系**：登录态管理、动态路由（按 `meta.permission` / `meta.roles` 过滤）、侧边栏动态菜单、按钮级权限指令 `v-permission` / `v-role`
- **完整示例**：工作台（统计卡片 + ECharts 折线图 / 环形图 + 待办 + 快捷操作 + 动态）、用户管理、角色管理（含权限树分配）、菜单管理（树形表格）、字典管理、个人中心
- **列表页规范**：统一的筛选区、工具栏、分页表格、弹窗表单，配合 `useTable` 减少重复代码
- **布局能力**：可折叠侧边栏、面包屑、多标签页（右键菜单：刷新 / 关闭其他 / 关闭全部）、页面缓存 keep-alive
- **主题切换**：亮 / 暗主题（CSS 变量 + Naive UI `darkTheme`），偏好持久化到 localStorage
- **版本号**：版本号统一来源于 `package.json` 的 `version`，构建时自动注入并展示在侧边栏底部与登录页
- **内置 Mock**：基于 axios adapter 的内存 Mock，无额外服务，开箱即用；环境变量一键切换真实后端
- **工程化**：TypeScript 严格模式、路径别名 `@`、ESLint 风格自动导入（Vue / Vue Router / Pinia API 无需手动 import，Naive UI 组件自动按需注册）

## 技术栈

| 分类 | 选型 |
| --- | --- |
| 框架 | Vue 3.5 + TypeScript 6 + Vite 8 |
| UI | Naive UI 2.45 |
| 状态管理 | Pinia 4 |
| 路由 | Vue Router 4（History 模式 + 动态路由） |
| HTTP | Axios 1.x（统一拦截 / 解包 / 错误提示 / 401 处理） |
| 图表 | ECharts 6（`src/plugins/echarts.ts` 按需注册） |
| 工具库 | `@vueuse/core`、`dayjs`、`nprogress` |
| 图标 | `@vicons/ionicons5` + `src/components/AppIcon` 统一封装 |
| 样式 | Sass（CSS 变量 + SCSS） |

## 快速开始

环境要求：Node.js `^22.18.0 || >=24.12.0`，推荐使用 npm。

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务（默认使用内置 Mock，无需后端）
npm run dev

# 3. 类型检查
npm run type-check

# 4. 构建生产包（含类型检查）
npm run build

# 5. 本地预览构建产物
npm run preview
```

开发地址默认 `http://localhost:5173`，可通过 `.env.development` 中的 `VITE_PORT` 修改。

## 演示账号

登录时需选择租户。内置 3 个租户种子：`default`（默认租户，启用）、`demo`（演示租户，启用）、`paused`（已停用，用于验证停用提示）。

**默认租户 `default`**

| 账号 | 密码 | 角色 | 权限范围 |
| --- | --- | --- | --- |
| `admin` | `admin123` | 超级管理员 | 通配权限 `*:*:*`，可访问全部菜单与按钮 |
| `operator` | `operator123` | 运营人员 | 工作台、用户管理（列表 / 新增 / 编辑）、字典管理 |
| `user` | `user123` | 普通用户 | 仅工作台 |

**演示租户 `demo`**（同名账号与默认租户完全隔离）

| 账号 | 密码 | 角色 | 权限范围 |
| --- | --- | --- | --- |
| `admin` | `admin123` | 超级管理员 | 通配权限 `*:*:*`（演示租户数据） |
| `operator` | `operator123` | 运营人员 | 工作台、用户管理、字典管理（演示租户数据） |

> 登录页会按所选租户展示演示账号并支持点击填充（仅 `VITE_USE_MOCK=true` 时展示）。Mock 数据保存在内存中，刷新页面后恢复初始状态。

## 环境变量

变量定义在根目录 `.env`、`.env.development`、`.env.production`：

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `VITE_APP_TITLE` | 应用标题（侧边栏、浏览器标题） | `Vue Admin Template` |
| `VITE_API_BASE_URL` | 接口请求前缀 / axios `baseURL` | `/api` |
| `VITE_USE_MOCK` | 是否启用内置 Mock（`true` / `false`） | 开发 `true`，生产 `false` |
| `VITE_PORT` | 开发服务端口 | `5173` |
| `VITE_PROXY_TARGET` | 开发环境真实后端地址（`VITE_USE_MOCK=false` 时生效） | `http://localhost:8080` |

### 切换真实后端

1. 将 `.env.development` 中 `VITE_USE_MOCK` 改为 `false`；
2. 将 `VITE_PROXY_TARGET` 指向后端服务地址（Vite 会把 `/api` 前缀去掉后代理过去）；
3. 后端接口按统一结构返回：`{ code: 200, message: '操作成功', data: ... }`，未登录返回 `code: 401`；
4. 接口路径对照 `src/api/modules/` 与 `src/mock/modules/` 保持字段一致即可直接联调。

## 目录结构

```text
vue-project-template/
├─ public/                         # 静态资源（favicon.svg 等）
├─ src/
│  ├─ api/                         # 接口层：按模块封装请求函数
│  │  ├─ modules/                  # auth / user / role / menu / dict / dashboard
│  │  └─ index.ts                  # 统一出口
│  ├─ assets/
│  │  ├─ images/                   # 图片 / Logo
│  │  └─ styles/                   # variables / reset / transition / index.scss
│  ├─ components/                  # 全局公共组件（自动注册）
│  │  ├─ AppIcon/                  # 图标组件（图标白名单 icons.ts）
│  │  ├─ EChart/                   # ECharts 容器组件（自适应尺寸、主题跟随）
│  │  └─ PageHeader/               # 页面标题头
│  ├─ composables/                 # 组合式函数：useTable / usePermission
│  ├─ config/                      # 应用配置、Naive UI 主题覆盖
│  ├─ constants/                   # 常量：存储 key、HTTP 状态码、正则、分页
│  ├─ directives/                  # 自定义指令：v-permission / v-role
│  ├─ layouts/BasicLayout/         # 主布局：Sidebar / Header / TagsView / AppMain
│  ├─ mock/                        # 内置 Mock（axios adapter）
│  │  ├─ db.ts                     # 内存数据库与种子数据
│  │  └─ modules/                  # 按业务模块拆分的 Mock 路由
│  ├─ plugins/                     # naive（离散 API）/ echarts（按需注册）
│  ├─ router/
│  │  ├─ routes/basic.ts           # 常量路由（登录、403、redirect）
│  │  ├─ routes/modules/           # 动态路由模块（dashboard / system / profile）
│  │  ├─ routes/index.ts           # asyncRoutes + constantRoutes + 404
│  │  ├─ guard.ts                  # 全局守卫：鉴权、动态路由、标题、进度条
│  │  └─ index.ts                  # 路由实例
│  ├─ stores/                      # Pinia：app / user / permission / tabs
│  ├─ types/                       # 全局类型定义（自动生成的 d.ts 也在其中）
│  ├─ utils/                       # request / auth / storage / tree / format / validate / download
│  └─ views/                       # 页面
│     ├─ dashboard/                # 工作台
│     ├─ login/                    # 登录
│     ├─ profile/                  # 个人中心
│     ├─ system/                   # 用户 / 角色 / 菜单 / 字典
│     ├─ redirect/                 # 标签页刷新中转
│     └─ error/                    # 403 / 404
├─ .env / .env.development / .env.production
├─ vite.config.ts
├─ AGENTS.md                       # 面向二次开发 / AI Agent 的约定与检查清单
└─ README.md
```

## 核心机制说明

### 1. 路由与权限

- 路由分为 `constantRoutes`（登录、403、redirect、404 兜底）与 `asyncRoutes`（工作台、系统管理、个人中心）。
- 每个动态路由通过 `meta` 描述权限：

```ts
{
  path: 'user',
  name: 'SystemUser',
  component: () => import('@/views/system/user/index.vue'),
  meta: { title: '用户管理', icon: 'PeopleOutline', permission: 'system:user:list', keepAlive: true },
}
```

- 登录后路由守卫调用 `fetchUserInfo` 获取角色与权限标识，`permissionStore.generateRoutes` 递归过滤 `asyncRoutes`，再通过 `router.addRoute` 注册；退出登录时通过保存的 remover 移除。
- 支持 `meta.permission`（单个权限标识，`admin` 的通配权限 `*:*:*` 直接放行）与 `meta.roles`（角色编码数组，满足其一即可）。
- 按钮级权限：`v-permission="'system:user:add'"`（可传数组，满足任意一个即显示）、`v-role="'admin'"`；逻辑中可使用 `usePermission()` 或 `userStore.hasPermission()`。
- 新增或调整菜单权限后，需要同步调整 `src/router/routes/modules/`、Mock 的 `seedMenus` 与 `roles.menuIds`（或真实后端的菜单 / 角色配置）。

### 2. 多租户

- **登录参数**：`POST /auth/login` 入参为 `{ tenantCode, username, password }`；租户列表由 `GET /auth/tenants` 提供（无需登录，仅返回启用租户）。
- **上下文传递**：token 携带租户与用户身份（Mock 格式 `mock-token.<tenantId>.<userId>.<random>`）；`request` 拦截器自动附加 `X-Tenant-Code` 请求头，真实后端可据此校验租户；`userStore.tenantCode` 与 `localStorage` 记录最近一次登录租户，登录页自动回填。
- **用户信息**：`/auth/userinfo` 返回 `tenantId / tenantCode / tenantName`，顶栏用户下拉与个人中心展示当前租户。
- **Mock 数据隔离**：`db.ts` 中用户、角色、字典均带 `tenantId`，系统管理接口只读写当前登录租户的数据；菜单为平台级共享配置，通过租户内角色的 `menuIds` 控制可见范围。每个租户的内置 `admin` 账号与 `admin` 角色受保护，不可删除 / 禁用 / 改权限。
- **真实后端对接**：后端可从 token 解析租户，或读取 `X-Tenant-Code` 请求头；所有租户内查询需按租户过滤，保持与 Mock 相同的字段与语义。

### 3. Mock 方案

- `VITE_USE_MOCK=true` 时，axios 使用自定义 adapter 动态加载 `src/mock`，不发真实网络请求。
- 统一响应 `{ code, message, data }`；`src/utils/request.ts` 自动解包，业务代码 `await getUserPage(...)` 直接拿到 `data`，失败时自动弹出 `message.error` 并 reject `ApiError`。
- `src/mock/db.ts` 含 3 个租户、20 条平台菜单（目录 / 菜单 / 按钮），默认租户 3 个角色 / 15 个用户 / 6 个字典，演示租户 2 个角色 / 3 个用户 / 2 个字典，并带业务校验（租户内置 admin 不可禁用 / 删除 / 改权限、角色被用户占用不可删除、菜单有子级不可删除等）。
- 新增接口时在 `src/mock/modules/` 编写 `MockRoute` 并聚合到 `modules/index.ts`。

### 4. 请求封装

- `src/utils/request.ts` 导出 `request`（已解包返回值）与 `axiosInstance`。
- 自动携带 `Authorization: Bearer <token>`，`code === 401` 或 HTTP 401 时清理登录态并跳转登录页（带 `redirect` 参数）。
- 请求配置支持 `showError: false` 关闭自动错误提示；`request.download(url, params, filename)` 用于文件下载。

### 5. 页面缓存

- 路由 `meta.keepAlive: true` 且页面组件 `defineOptions({ name: 'Xxx' })` 与路由 `name` 完全一致时生效；`tabsStore.cachedViews` 由标签页自动维护。

### 6. 主题与样式

- 亮 / 暗主题通过 `html.dark` 类切换，颜色统一使用 `src/assets/styles/variables.scss` 中的 CSS 变量（如 `--app-text`、`--app-border`、`--app-card-bg`）。
- 全局工具类：`.page`、`.app-card`、`.filter-card`、`.table-card`、`.table-toolbar`、`.filter-form`、`.table-actions`。
- Naive UI 组件在模板中自动按需引入；**在 `h()` render 函数中使用的 Naive 组件需显式 import**（如 `NButton`、`NTag`）。

### 7. 图标

- 图标统一通过 `<AppIcon name="PeopleOutline" :size="16" />` 使用，名称必须在 `src/components/AppIcon/icons.ts` 的白名单中注册；菜单管理表单的图标下拉也来自该白名单。

### 8. 版本号

- 唯一来源为 `package.json` 的 `version` 字段（当前 `1.0.0`）；`vite.config.ts` 在构建 / 开发时通过 `define` 注入全局常量 `__APP_VERSION__`。
- 业务代码统一使用 `src/constants/app.ts` 导出的 `APP_VERSION` 常量（如 `import { APP_VERSION } from '@/constants'`），禁止硬编码版本号。
- 默认展示位置：登录页底部、侧边栏底部版本标识；升级版本只需更新 `package.json` 的 `version` 并重新构建：

```bash
# 按语义化版本推进版本号（patch / minor / major），并以新版本重新构建
npm version patch --no-git-tag-version
npm run build
```

## 部署

`npm run build` 产物在 `dist/`，为纯静态资源。由于使用 History 路由，需将未匹配的请求回退到 `index.html`。Nginx 示例：

```nginx
server {
  listen 80;
  server_name your-domain.com;
  root /usr/share/nginx/html;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location /api/ {
    proxy_pass http://backend:8080/;
  }
}
```

如果部署在子路径下，请在 `vite.config.ts` 中设置 `base` 并同步调整 `VITE_API_BASE_URL`。

## 二次开发

新增页面、CRUD 模块、接口、Mock、权限的具体步骤与检查清单见 [AGENTS.md](./AGENTS.md)。
