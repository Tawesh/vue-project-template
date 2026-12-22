/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 应用标题 */
  readonly VITE_APP_TITLE: string
  /** 接口请求前缀 */
  readonly VITE_API_BASE_URL: string
  /** 是否启用 Mock：'true' | 'false' */
  readonly VITE_USE_MOCK: string
  /** 开发服务器端口 */
  readonly VITE_PORT?: string
  /** 开发代理目标地址 */
  readonly VITE_PROXY_TARGET?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** 应用版本号：构建时由 vite.config.ts 从 package.json 的 version 注入 */
declare const __APP_VERSION__: string
