import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { MockContext, MockResult, MockRoute } from './types'
import { MockError } from './types'
import { mockRoutes } from './modules'

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function parseBody(data: unknown): Record<string, any> {
  if (!data) return {}
  if (typeof data === 'string') {
    try {
      return JSON.parse(data) as Record<string, any>
    } catch {
      return {}
    }
  }
  if (typeof data === 'object' && !(data instanceof FormData)) {
    return data as Record<string, any>
  }
  return {}
}

function normalizeHeaders(headers: unknown): Record<string, any> {
  if (!headers) return {}
  if (typeof (headers as { toJSON?: () => Record<string, any> }).toJSON === 'function') {
    return (headers as { toJSON: () => Record<string, any> }).toJSON()
  }
  return headers as Record<string, any>
}

/** 将 /system/users/:id 与 /system/users/12 匹配并提取路径参数 */
function matchRoute(routeUrl: string, path: string): Record<string, string> | null {
  const routeSegs = routeUrl.split('/').filter(Boolean)
  const pathSegs = path.split('/').filter(Boolean)
  if (routeSegs.length !== pathSegs.length) return null

  const params: Record<string, string> = {}
  for (let index = 0; index < routeSegs.length; index += 1) {
    const routeSeg = routeSegs[index] as string
    const pathSeg = pathSegs[index] as string
    if (routeSeg.startsWith(':')) {
      params[routeSeg.slice(1)] = decodeURIComponent(pathSeg)
    } else if (routeSeg !== pathSeg) {
      return null
    }
  }
  return params
}

function createResponse(config: InternalAxiosRequestConfig, result: MockResult): AxiosResponse {
  return {
    data: {
      code: result.code ?? 200,
      message: result.message ?? '操作成功',
      data: result.data ?? null,
    },
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  }
}

/**
 * 内置 Mock 适配器入口：作为 axios adapter 接入，无需额外 mock 服务
 * 新增接口时在 src/mock/modules 下按模块编写 MockRoute 并聚合到 modules/index.ts
 */
export async function handleMockRequest(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  // 模拟真实网络延迟
  await sleep(120 + Math.floor(Math.random() * 200))

  const method = (config.method || 'get').toLowerCase()
  const rawUrl = config.url || ''
  const [pathname, search = ''] = rawUrl.split('?')

  let path = pathname || '/'
  if (!path.startsWith('/')) path = '/' + path
  // 若手动拼接了 baseURL，则去掉前缀再匹配
  const base = String(config.baseURL || '').replace(/\/$/, '')
  if (base && path.startsWith(base + '/')) path = path.slice(base.length)

  const urlQuery = Object.fromEntries(new URLSearchParams(search))
  const query = { ...urlQuery, ...((config.params as Record<string, any>) || {}) }
  const body = parseBody(config.data)
  const headers = normalizeHeaders(config.headers)
  const authHeader = String(headers.authorization || headers.Authorization || '')
  const token = authHeader.replace(/^Bearer\s+/i, '')

  const ctx: MockContext = {
    method,
    path,
    params: {},
    query,
    body,
    headers,
    token,
    config,
  }

  for (const route of mockRoutes) {
    const matched = findRoute(route, method, path)
    if (!matched) continue
    ctx.params = matched
    try {
      const result = await route.handler(ctx)
      return createResponse(config, result)
    } catch (error) {
      if (error instanceof MockError) {
        return createResponse(config, { code: error.code, message: error.message })
      }
      throw error
    }
  }

  return createResponse(config, {
    code: 404,
    message: 'Mock 接口不存在：' + method.toUpperCase() + ' ' + path,
  })
}

function findRoute(route: MockRoute, method: string, path: string): Record<string, string> | null {
  if (route.method !== method) return null
  return matchRoute(route.url, path)
}

export type { MockRoute }
