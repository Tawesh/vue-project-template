import dayjs from 'dayjs'

export function formatDateTime(value?: string | number | Date | null, pattern = 'YYYY-MM-DD HH:mm:ss'): string {
  if (!value) return '-'
  const date = dayjs(value)
  return date.isValid() ? date.format(pattern) : '-'
}

export function formatNumber(value: number): string {
  return value.toLocaleString('zh-CN')
}

export function formatCurrency(value: number, fractionDigits = 2): string {
  return value.toLocaleString('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
}
