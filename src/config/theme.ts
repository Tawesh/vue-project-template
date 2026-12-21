import type { GlobalThemeOverrides } from 'naive-ui'

/** Naive UI 全局主题变量，亮/暗主题共用 */
export const themeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#2563eb',
    primaryColorHover: '#3b82f6',
    primaryColorPressed: '#1d4ed8',
    primaryColorSuppl: '#3b82f6',
    infoColor: '#2563eb',
    successColor: '#16a34a',
    warningColor: '#d97706',
    errorColor: '#dc2626',
    borderRadius: '8px',
    borderRadiusSmall: '6px',
    fontFamily:
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
    fontFamilyMono: "'JetBrains Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace",
  },
  Button: {
    fontWeight: '500',
  },
  Card: {
    borderRadius: '12px',
  },
  DataTable: {
    borderRadius: '10px',
  },
  Dialog: {
    borderRadius: '14px',
  },
}
