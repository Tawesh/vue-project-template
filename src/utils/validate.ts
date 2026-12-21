import { REGEX } from '@/constants'

export const isExternal = (path: string): boolean => /^(https?:|mailto:|tel:)/.test(path)

export const isPhone = (value: string): boolean => REGEX.phone.test(value)

export const isEmail = (value: string): boolean => REGEX.email.test(value)

export const isUsername = (value: string): boolean => REGEX.username.test(value)

export const isDictType = (value: string): boolean => REGEX.dictType.test(value)
