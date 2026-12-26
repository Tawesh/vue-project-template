import { STORAGE_KEYS } from '@/constants'
import { storage } from './storage'

export function getToken(): string {
  return storage.get<string>(STORAGE_KEYS.TOKEN, '')
}

export function setToken(token: string): void {
  storage.set(STORAGE_KEYS.TOKEN, token)
}

export function removeToken(): void {
  storage.remove(STORAGE_KEYS.TOKEN)
}


export function getTenantCode(): string {
  return storage.get<string>(STORAGE_KEYS.TENANT_CODE, '')
}

export function setTenantCode(tenantCode: string): void {
  storage.set(STORAGE_KEYS.TENANT_CODE, tenantCode)
}

export function removeTenantCode(): void {
  storage.remove(STORAGE_KEYS.TENANT_CODE)
}
