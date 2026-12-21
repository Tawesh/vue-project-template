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
