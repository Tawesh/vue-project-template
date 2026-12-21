/** 业务成功码 */
export const SUCCESS_CODE = 200
/** 登录失效业务码 */
export const UNAUTHORIZED_CODE = 401

export const HTTP_ERROR_MESSAGES: Record<number, string> = {
  400: '请求参数错误',
  401: '登录状态已失效，请重新登录',
  403: '没有权限访问该资源',
  404: '请求的资源不存在',
  408: '请求超时',
  500: '服务器内部错误',
  502: '网关错误',
  503: '服务暂不可用',
  504: '网关超时',
}
