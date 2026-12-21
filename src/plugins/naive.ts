import { computed, ref } from 'vue'
import { createDiscreteApi, darkTheme, dateZhCN, zhCN } from 'naive-ui'
import { themeOverrides } from '@/config/theme'

/** 当前主题名（由 app store 同步，供离散 API 使用） */
export const naiveThemeName = ref<'light' | 'dark'>('light')

const configProviderProps = computed(() => ({
  theme: naiveThemeName.value === 'dark' ? darkTheme : null,
  themeOverrides,
  locale: zhCN,
  dateLocale: dateZhCN,
}))

/**
 * 脱离组件树的离散 API：用于 request 拦截器、store 等非组件上下文
 * 组件内请优先使用 useMessage / useDialog / useNotification
 */
export const { message, dialog, notification, loadingBar } = createDiscreteApi(
  ['message', 'dialog', 'notification', 'loadingBar'],
  { configProviderProps },
)
