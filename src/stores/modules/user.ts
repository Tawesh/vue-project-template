import { defineStore } from 'pinia'
import {
  getUserInfoApi,
  loginApi,
  logoutApi,
  updateProfileApi,
} from '@/api/modules/auth'
import type { LoginParams, ProfilePayload, UserInfo } from '@/types'
import { getTenantCode, getToken, removeToken, setTenantCode, setToken } from '@/utils/auth'

interface UserState {
  token: string
  /** 当前（或最近一次）登录的租户编码 */
  tenantCode: string
  userInfo: UserInfo | null
}

/** 超级管理员通配权限 */
const ALL_PERMISSION = '*:*:*'

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    token: getToken(),
    tenantCode: getTenantCode(),
    userInfo: null,
  }),

  getters: {
    isLoggedIn: (state) => Boolean(state.token),
    isUserInfoLoaded: (state) => state.userInfo !== null,
    roles: (state) => state.userInfo?.roles ?? [],
    permissions: (state) => state.userInfo?.permissions ?? [],
    nickname: (state) => state.userInfo?.nickname ?? '',
    avatar: (state) => state.userInfo?.avatar ?? '',
    tenantName: (state) => state.userInfo?.tenantName ?? '',
    tenantId: (state) => state.userInfo?.tenantId ?? 0,
    isAdmin: (state) => (state.userInfo?.roles ?? []).includes('admin'),

    /**
     * 权限校验（getter 返回函数）
     * - 支持通配符 *:*:*
     * - 传入数组时满足任意一个即可
     */
    hasPermission:
      (state) =>
      (permission: string | string[]): boolean => {
        if (!permission || (Array.isArray(permission) && permission.length === 0)) return true
        const owned = state.userInfo?.permissions ?? []
        if (owned.includes(ALL_PERMISSION)) return true
        const required = Array.isArray(permission) ? permission : [permission]
        return required.some((item) => owned.includes(item))
      },

    /** 角色校验：传入数组时具备任意一个角色即可 */
    hasRole:
      (state) =>
      (roles: string | string[]): boolean => {
        if (!roles || (Array.isArray(roles) && roles.length === 0)) return true
        const owned = state.userInfo?.roles ?? []
        const required = Array.isArray(roles) ? roles : [roles]
        return required.some((item) => owned.includes(item))
      },
  },

  actions: {
    /** 登录：成功后保存 token 与租户上下文，用户信息由路由守卫拉取 */
    async login(params: LoginParams) {
      const result = await loginApi(params)
      this.token = result.token
      this.tenantCode = params.tenantCode
      setToken(result.token)
      setTenantCode(params.tenantCode)
      return result
    },

    /** 拉取当前用户信息（角色、权限） */
    async fetchUserInfo() {
      const info = await getUserInfoApi()
      this.userInfo = info
      return info
    },

    /** 更新个人资料并同步本地用户信息 */
    async updateProfile(data: ProfilePayload) {
      const info = await updateProfileApi(data)
      this.userInfo = info
      return info
    },

    /** 退出登录：无论接口是否成功都清空本地状态 */
    async logout() {
      try {
        if (this.token) await logoutApi()
      } catch {
        // 退出接口失败不阻断本地清理
      } finally {
        this.resetState()
      }
    },

    /** 清空登录态（token + 用户信息）；保留最近一次租户编码，便于下次登录自动回填 */
    resetState() {
      this.token = ''
      this.userInfo = null
      this.tenantCode = getTenantCode()
      removeToken()
    },
  },
})
