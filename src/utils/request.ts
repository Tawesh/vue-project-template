import axios, { type AxiosAdapter, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { HTTP_ERROR_MESSAGES, SUCCESS_CODE, UNAUTHORIZED_CODE } from '@/constants'
import { message } from '@/plugins/naive'
import { getTenantCode, getToken, removeToken } from './auth'
import { downloadBlob, getFileNameFromDisposition } from './download'
import type { ApiResponse } from '@/types'

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** 请求失败时是否自动弹出错误提示，默认 true */
    showError?: boolean
  }
}

export class ApiError extends Error {
  code: number

  constructor(message: string, code: number) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

let unauthorizedNotified = false

/** 登录失效统一处理：清除 token 并跳转登录页（携带当前地址便于登录后回跳） */
function handleUnauthorized(): void {
  removeToken()
  if (unauthorizedNotified) return
  unauthorizedNotified = true
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  const current = window.location.pathname + window.location.search
  const isLoginPage = window.location.pathname.startsWith(base + '/login')
  const query = isLoginPage ? '' : '?redirect=' + encodeURIComponent(current)
  window.setTimeout(() => {
    window.location.href = base + '/login' + query
  }, 300)
}

/** Mock 适配器：仅在 VITE_USE_MOCK=true 时按需动态加载 mock 模块 */
const mockAdapter: AxiosAdapter = async (config) => {
  const { handleMockRequest } = await import('@/mock')
  return handleMockRequest(config)
}

const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json;charset=UTF-8' },
  adapter: import.meta.env.VITE_USE_MOCK === 'true' ? mockAdapter : undefined,
})

service.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = 'Bearer ' + token
  }
  // 多租户上下文：真实后端可据此校验/切换租户，Mock 以 token 中的租户为准
  const tenantCode = getTenantCode()
  if (tenantCode) {
    config.headers['X-Tenant-Code'] = tenantCode
  }
  return config
})

service.interceptors.response.use(
  (response: AxiosResponse) => {
    // 二进制流（文件下载）直接透传完整响应
    if (response.config.responseType === 'blob') return response

    const res = response.data as ApiResponse | undefined
    // 非标准结构（如第三方接口）直接返回原始数据
    if (!res || typeof res.code !== 'number') return response.data

    if (res.code === SUCCESS_CODE) {
      // 统一解包：业务代码拿到的就是 data 本身
      return res.data as never
    }

    if (res.code === UNAUTHORIZED_CODE) {
      handleUnauthorized()
      return Promise.reject(new ApiError(res.message || '登录状态已失效', res.code))
    }

    if (response.config.showError !== false) {
      message.error(res.message || '请求失败')
    }
    return Promise.reject(new ApiError(res.message || '请求失败', res.code))
  },
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error)

    const status = error.response?.status as number | undefined
    const serverMessage = error.response?.data?.message as string | undefined
    let text = serverMessage || (status ? HTTP_ERROR_MESSAGES[status] : '') || '网络异常，请检查网络连接'
    if (error.code === 'ECONNABORTED') text = '请求超时，请稍后重试'

    if (status === 401) {
      handleUnauthorized()
    } else if (error.config?.showError !== false) {
      message.error(text)
    }
    return Promise.reject(new ApiError(text, status ?? -1))
  },
)

export interface RequestConfig extends AxiosRequestConfig {
  showError?: boolean
}

export interface RequestInstance {
  <T = unknown>(config: RequestConfig): Promise<T>
  get<T = unknown>(url: string, config?: RequestConfig): Promise<T>
  post<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<T>
  put<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<T>
  patch<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<T>
  delete<T = unknown>(url: string, config?: RequestConfig): Promise<T>
  /** 下载文件（自动解析文件名并触发浏览器下载） */
  download(url: string, params?: Record<string, unknown>, filename?: string): Promise<void>
}

const rawService = service

// 将 axios 实例包装为「返回值已解包为 data」的类型
export const request = service as unknown as RequestInstance & {
  raw: typeof rawService
}

request.download = async (url, params, filename) => {
  const response = await rawService.get<Blob>(url, { params, responseType: 'blob' })
  const disposition = response.headers?.['content-disposition'] as string | undefined
  downloadBlob(response.data, getFileNameFromDisposition(disposition, filename || 'download'))
}

export { service as axiosInstance }
