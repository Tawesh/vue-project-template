import type { InternalAxiosRequestConfig } from 'axios'

export interface MockContext {
  method: string
  /** 去掉 baseURL 与 query 后的请求路径，如 /system/users/1 */
  path: string
  /** 路径参数，如 :id */
  params: Record<string, string>
  /** query 参数（URL 查询串与 axios params 合并） */
  query: Record<string, any>
  /** 请求体（JSON 已解析） */
  body: Record<string, any>
  headers: Record<string, any>
  /** 去掉 Bearer 前缀后的 token */
  token: string
  config: InternalAxiosRequestConfig
}

export type MockHandler = (ctx: MockContext) => MockResult | Promise<MockResult>

export interface MockRoute {
  method: 'get' | 'post' | 'put' | 'delete' | 'patch'
  /** 支持 :param 占位，如 /system/users/:id */
  url: string
  handler: MockHandler
}

export interface MockResult {
  code?: number
  message?: string
  data?: unknown
}

export class MockError extends Error {
  code: number

  constructor(message: string, code = 400) {
    super(message)
    this.name = 'MockError'
    this.code = code
  }
}
