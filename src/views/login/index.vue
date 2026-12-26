<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMessage, type FormInst, type FormRules } from 'naive-ui'
import AppIcon from '@/components/AppIcon/index.vue'
import logoUrl from '@/assets/images/logo.svg'
import { getTenantsApi } from '@/api/modules/auth'
import { APP_TITLE, APP_VERSION, HOME_PATH } from '@/constants'
import { useAppStore, useUserStore } from '@/stores'
import type { TenantOption } from '@/types'

defineOptions({ name: 'Login' })

interface DemoAccount {
  label: string
  username: string
  password: string
  desc: string
}

/** 演示账号仅在启用内置 Mock 时展示，避免连接真实后端时暴露测试凭据 */
const IS_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const demoAccountsByTenant: Record<string, DemoAccount[]> = {
  default: [
    { label: '超级管理员', username: 'admin', password: 'admin123', desc: '全部权限' },
    { label: '运营人员', username: 'operator', password: 'operator123', desc: '部分权限' },
    { label: '普通用户', username: 'user', password: 'user123', desc: '仅工作台' },
  ],
  demo: [
    { label: '租户管理员', username: 'admin', password: 'admin123', desc: '全部权限' },
    { label: '运营人员', username: 'operator', password: 'operator123', desc: '部分权限' },
  ],
}

/** 左侧品牌面板中的抽象控制台预览（纯装饰，不承载信息） */
const previewBars = [42, 64, 50, 78, 58, 88, 70]

const route = useRoute()
const router = useRouter()
const message = useMessage()
const appStore = useAppStore()
const userStore = useUserStore()

const formRef = ref<FormInst | null>(null)
const loading = ref(false)
const tenants = ref<TenantOption[]>([])
const tenantLoading = ref(false)
const tenantError = ref(false)

const form = reactive({
  tenantCode: userStore.tenantCode || '',
  username: '',
  password: '',
})

const rules: FormRules = {
  tenantCode: [{ required: true, message: '请选择所属租户', trigger: ['change', 'blur'] }],
  username: [{ required: true, message: '请输入用户名', trigger: ['input', 'blur'] }],
  password: [{ required: true, message: '请输入密码', trigger: ['input', 'blur'] }],
}

const tenantOptions = computed(() =>
  tenants.value.map((tenant) => ({
    label: tenant.name + '（' + tenant.code + '）',
    value: tenant.code,
  })),
)

const selectedTenantName = computed(
  () => tenants.value.find((tenant) => tenant.code === form.tenantCode)?.name ?? '',
)

const demoAccounts = computed<DemoAccount[]>(() =>
  IS_MOCK ? (demoAccountsByTenant[form.tenantCode] ?? []) : [],
)

function fillAccount(account: DemoAccount): void {
  form.username = account.username
  form.password = account.password
}

function fillDefaultDemoAccount(): void {
  const first = demoAccounts.value[0]
  if (IS_MOCK && first) fillAccount(first)
}

async function loadTenants(): Promise<void> {
  tenantLoading.value = true
  tenantError.value = false
  try {
    const list = await getTenantsApi()
    tenants.value = list
    const currentValid = list.some((tenant) => tenant.code === form.tenantCode)
    if (!currentValid) {
      const remembered = list.find((tenant) => tenant.code === userStore.tenantCode)
      form.tenantCode = remembered?.code ?? list[0]?.code ?? ''
    }
    if (!form.username) fillDefaultDemoAccount()
  } catch {
    tenants.value = []
    tenantError.value = true
  } finally {
    tenantLoading.value = false
  }
}

function handleTenantChange(): void {
  formRef.value?.restoreValidation()
  const first = demoAccounts.value[0]
  if (IS_MOCK && first) fillAccount(first)
}

async function handleLogin(): Promise<void> {
  if (loading.value) return
  try {
    await formRef.value?.validate()
  } catch {
    return
  }

  loading.value = true
  try {
    await userStore.login({
      tenantCode: form.tenantCode,
      username: form.username.trim(),
      password: form.password,
    })
    message.success('登录成功')
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : HOME_PATH
    await router.replace(redirect.startsWith('/') ? redirect : HOME_PATH)
  } catch {
    // 错误提示由请求拦截器统一弹出
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  void loadTenants()
})
</script>

<template>
  <div class="login-page">
    <section class="login-stage">
      <div class="login-stage__bg" aria-hidden="true" />

      <header class="stage-brand">
        <span class="stage-brand__mark">
          <img :src="logoUrl" alt="" />
        </span>
        <div class="stage-brand__text">
          <strong>{{ APP_TITLE }}</strong>
          <span>ADMIN CONSOLE</span>
        </div>
      </header>

      <div class="stage-main">
        <p class="stage-main__eyebrow">Vue 3 · TypeScript · Naive UI</p>
        <h2 class="stage-main__title">多租户企业级<br />后台管理模版</h2>
        <p class="stage-main__desc">
          统一租户身份、细粒度权限与清晰的工程分层，作为业务系统二次开发的起点。
        </p>

        <div class="stage-preview" aria-hidden="true">
          <div class="preview-bar">
            <span class="preview-bar__dots"><i /><i /><i /></span>
            <span class="preview-bar__tenant">租户 · default</span>
            <span class="preview-bar__avatar" />
          </div>
          <div class="preview-body">
            <aside class="preview-side">
              <span class="preview-side__brand" />
              <span class="preview-side__nav is-active" />
              <span class="preview-side__nav" />
              <span class="preview-side__nav" />
              <span class="preview-side__nav" />
            </aside>
            <div class="preview-main">
              <div class="preview-kpis"><i /><i /><i /></div>
              <div class="preview-chart">
                <span
                  v-for="(bar, index) in previewBars"
                  :key="index"
                  :style="{ height: bar + '%' }"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer class="stage-footer">
        <span>v{{ APP_VERSION }}</span>
        <span>多租户 · RBAC · Mock Ready</span>
      </footer>
    </section>

    <section class="login-pane">
      <button
        type="button"
        class="login-pane__theme"
        :aria-label="appStore.theme === 'dark' ? '切换到亮色主题' : '切换到暗色主题'"
        :title="appStore.theme === 'dark' ? '切换到亮色主题' : '切换到暗色主题'"
        @click="appStore.toggleTheme()"
      >
        <AppIcon :name="appStore.theme === 'dark' ? 'SunnyOutline' : 'MoonOutline'" :size="18" />
      </button>

      <div class="login-pane__inner">
        <header class="login-mobile-brand">
          <img :src="logoUrl" alt="" class="login-mobile-brand__logo" />
          <div>
            <strong>{{ APP_TITLE }}</strong>
            <span>ADMIN CONSOLE</span>
          </div>
        </header>

        <header class="login-head">
          <h1>登录控制台</h1>
          <p>选择所属租户，验证账号后进入管理后台</p>
        </header>

        <div v-if="tenantError" class="login-alert" role="alert">
          <AppIcon name="AlertCircleOutline" :size="16" />
          <span>租户列表加载失败，请检查网络后重试</span>
          <button type="button" class="login-alert__retry" @click="loadTenants">重试</button>
        </div>

        <n-form
          ref="formRef"
          class="login-form"
          :model="form"
          :rules="rules"
          size="large"
          label-placement="top"
        >
          <n-form-item label="所属租户" path="tenantCode">
            <n-select
              v-model:value="form.tenantCode"
              :options="tenantOptions"
              :loading="tenantLoading"
              :disabled="tenantLoading || tenantError"
              :placeholder="tenantLoading ? '正在加载租户…' : '请选择所属租户'"
              @update:value="handleTenantChange"
            />
          </n-form-item>
          <n-form-item label="用户名" path="username">
            <n-input
              v-model:value="form.username"
              placeholder="请输入用户名"
              clearable
              :disabled="tenantLoading"
              @keyup.enter="handleLogin"
            >
              <template #prefix>
                <AppIcon name="PersonOutline" :size="16" />
              </template>
            </n-input>
          </n-form-item>
          <n-form-item label="密码" path="password">
            <n-input
              v-model:value="form.password"
              type="password"
              placeholder="请输入密码"
              show-password-on="click"
              :disabled="tenantLoading"
              @keyup.enter="handleLogin"
            >
              <template #prefix>
                <AppIcon name="LockClosedOutline" :size="16" />
              </template>
            </n-input>
          </n-form-item>

          <n-button
            class="login-submit"
            type="primary"
            size="large"
            block
            :loading="loading"
            :disabled="tenantLoading || tenantError"
            @click="handleLogin"
          >
            登录
            <template #icon>
              <AppIcon name="LogInOutline" :size="17" />
            </template>
          </n-button>
        </n-form>

        <div v-if="demoAccounts.length > 0" class="login-demo">
          <div class="login-demo__head">
            <span>演示账号</span>
            <small>{{ selectedTenantName }} · 点击填充</small>
          </div>
          <div class="login-demo__grid">
            <button
              v-for="account in demoAccounts"
              :key="account.username"
              type="button"
              class="demo-card"
              :class="{ 'is-active': form.username === account.username }"
              :title="account.username + ' / ' + account.password + ' · ' + account.desc"
              @click="fillAccount(account)"
            >
              <span class="demo-card__role">{{ account.label }}</span>
              <span class="demo-card__account">{{ account.username }}</span>
            </button>
          </div>
        </div>
      </div>

      <footer class="login-pane__footer">{{ APP_TITLE }} · v{{ APP_VERSION }}</footer>
    </section>
  </div>
</template>

<style scoped lang="scss">
.login-page {
  display: grid;
  grid-template-columns: minmax(440px, 46%) minmax(0, 1fr);
  min-height: 100vh;
  background: var(--app-bg);
}

/* ------------------------------ 左侧品牌舞台 ------------------------------ */
.login-stage {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 36px 44px 28px;
  overflow: hidden;
  color: #e2e8f0;
  background: #080d18;
  border-right: 1px solid rgba(255, 255, 255, 0.06);

  &__bg {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(78% 58% at 10% 0%, rgba(37, 99, 235, 0.32), transparent 62%),
      radial-gradient(56% 44% at 96% 92%, rgba(14, 165, 233, 0.14), transparent 66%);

    &::before {
      position: absolute;
      inset: 0;
      content: '';
      background-image: linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
      background-size: 48px 48px;
      mask-image: radial-gradient(ellipse 92% 82% at 28% 28%, #000 18%, transparent 78%);
    }
  }
}

.stage-brand {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 12px;

  &__mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 10px;

    img {
      width: 24px;
      height: 24px;
    }
  }

  &__text {
    display: flex;
    flex-direction: column;
    line-height: 1.3;

    strong {
      font-size: 14px;
      font-weight: 600;
      color: #f8fafc;
      letter-spacing: 0.2px;
    }

    span {
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 10px;
      color: rgba(148, 163, 184, 0.7);
      letter-spacing: 0.16em;
    }
  }
}

.stage-main {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: 1;
  max-width: 500px;
  padding: 32px 0;

  &__eyebrow {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    font-family: 'JetBrains Mono', Consolas, monospace;
    font-size: 11px;
    color: rgba(147, 197, 253, 0.85);
    letter-spacing: 0.14em;
    text-transform: uppercase;

    &::before {
      width: 22px;
      height: 1px;
      background: rgba(147, 197, 253, 0.5);
      content: '';
    }
  }

  &__title {
    margin: 18px 0 14px;
    font-size: clamp(30px, 3.1vw, 42px);
    font-weight: 600;
    line-height: 1.24;
    color: #f8fafc;
    letter-spacing: 0.4px;
  }

  &__desc {
    max-width: 410px;
    margin: 0 0 28px;
    font-size: 14px;
    line-height: 1.75;
    color: rgba(203, 213, 225, 0.72);
  }
}

.stage-preview {
  width: 100%;
  max-width: 440px;
  overflow: hidden;
  background: rgba(15, 23, 42, 0.55);
  border: 1px solid rgba(148, 163, 225, 0.14);
  border-radius: 12px;
  box-shadow: 0 28px 60px -24px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

.preview-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 34px;
  padding: 0 12px;
  background: rgba(255, 255, 255, 0.02);
  border-bottom: 1px solid rgba(148, 163, 225, 0.1);

  &__dots {
    display: flex;
    gap: 5px;

    i {
      width: 7px;
      height: 7px;
      background: rgba(148, 163, 184, 0.28);
      border-radius: 50%;
    }
  }

  &__tenant {
    margin-left: 6px;
    padding: 2px 8px;
    font-size: 11px;
    color: rgba(148, 163, 184, 0.75);
    background: rgba(15, 23, 42, 0.6);
    border: 1px solid rgba(148, 163, 184, 0.18);
    border-radius: 999px;
  }

  &__avatar {
    width: 16px;
    height: 16px;
    margin-left: auto;
    background: linear-gradient(135deg, #60a5fa, #2563eb);
    border-radius: 50%;
  }
}

.preview-body {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  min-height: 190px;
}

.preview-side {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 12px 10px;
  background: rgba(2, 6, 23, 0.35);
  border-right: 1px solid rgba(148, 163, 225, 0.1);

  &__brand {
    width: 22px;
    height: 22px;
    margin-bottom: 4px;
    background: rgba(59, 130, 246, 0.9);
    border-radius: 6px;
  }

  &__nav {
    height: 8px;
    background: rgba(148, 163, 184, 0.16);
    border-radius: 4px;

    &:nth-child(3) {
      width: 76%;
    }

    &:nth-child(4) {
      width: 88%;
    }

    &:nth-child(5) {
      width: 64%;
    }

    &.is-active {
      width: 100%;
      background: rgba(59, 130, 246, 0.55);
    }
  }
}

.preview-main {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
}

.preview-kpis {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;

  i {
    height: 36px;
    background: rgba(148, 163, 225, 0.05);
    border: 1px solid rgba(148, 163, 225, 0.1);
    border-radius: 6px;
  }
}

.preview-chart {
  display: flex;
  align-items: flex-end;
  gap: 9px;
  height: 96px;
  padding: 0 4px;

  span {
    flex: 1;
    min-width: 6px;
    background: linear-gradient(180deg, rgba(59, 130, 246, 0.85), rgba(59, 130, 246, 0.18));
    border-radius: 3px 3px 0 0;

    &:nth-child(4),
    &:nth-child(6) {
      background: linear-gradient(180deg, rgba(125, 211, 252, 0.9), rgba(56, 189, 248, 0.16));
    }
  }
}

.stage-footer {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: rgba(148, 163, 184, 0.55);
  font-variant-numeric: tabular-nums;
}

/* ------------------------------ 右侧登录区 ------------------------------ */
.login-pane {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 32px 28px;

  &__theme {
    position: absolute;
    top: 20px;
    right: 24px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    padding: 0;
    color: var(--app-text-secondary);
    background: var(--app-card-bg);
    border: 1px solid var(--app-border);
    border-radius: 8px;
    cursor: pointer;
    transition: color 0.15s, border-color 0.15s;

    &:hover {
      color: var(--app-text);
      border-color: var(--app-primary-border);
    }

    &:focus-visible {
      outline: 2px solid var(--app-primary);
      outline-offset: 2px;
    }
  }

  &__inner {
    width: 100%;
    max-width: 392px;
    margin: auto 0;
  }

  &__footer {
    margin-top: 28px;
    font-size: 12px;
    color: var(--app-text-secondary);
    text-align: center;
    letter-spacing: 0.2px;
  }
}

.login-mobile-brand {
  display: none;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;

  &__logo {
    width: 34px;
    height: 34px;
  }

  div {
    display: flex;
    flex-direction: column;
    line-height: 1.3;

    strong {
      font-size: 14px;
      font-weight: 600;
      color: var(--app-text);
    }

    span {
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 10px;
      color: var(--app-text-secondary);
      letter-spacing: 0.14em;
    }
  }
}

.login-head {
  margin-bottom: 26px;

  h1 {
    margin: 0 0 8px;
    font-size: 26px;
    font-weight: 600;
    line-height: 1.3;
    color: var(--app-text);
    letter-spacing: -0.2px;
  }

  p {
    margin: 0;
    font-size: 14px;
    line-height: 1.6;
    color: var(--app-text-secondary);
  }
}

.login-alert {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  margin-bottom: 16px;
  font-size: 13px;
  color: var(--app-text);
  background: color-mix(in srgb, #ef4444 10%, var(--app-card-bg));
  border: 1px solid color-mix(in srgb, #ef4444 35%, var(--app-border));
  border-radius: 8px;

  :deep(.n-icon) {
    flex-shrink: 0;
    color: #ef4444;
  }

  span {
    flex: 1;
    min-width: 0;
  }

  &__retry {
    flex-shrink: 0;
    padding: 0;
    font-size: 13px;
    color: var(--app-primary);
    background: transparent;
    border: none;
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }

    &:focus-visible {
      outline: 2px solid var(--app-primary);
      outline-offset: 2px;
      border-radius: 4px;
    }
  }
}

.login-form {
  :deep(.n-form-item) {
    margin-bottom: 18px;
  }

  :deep(.n-form-item-label) {
    font-size: 13px;
    font-weight: 500;
    color: var(--app-text);
  }

  .login-submit {
    height: 44px;
    margin-top: 6px;
    font-size: 15px;
    letter-spacing: 0.5px;
  }
}

.login-demo {
  margin-top: 26px;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 10px;
    font-size: 12px;
    color: var(--app-text-secondary);

    span {
      font-weight: 500;
    }

    small {
      font-size: 12px;
      color: var(--app-text-secondary);
    }
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
    gap: 8px;
  }
}

.demo-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  width: 100%;
  padding: 9px 12px;
  font: inherit;
  color: var(--app-text);
  text-align: left;
  background: var(--app-card-bg);
  border: 1px solid var(--app-border);
  border-radius: 8px;
  cursor: pointer;
  transition: border-color 0.15s, background-color 0.15s, box-shadow 0.15s;

  &__role {
    font-size: 12px;
    color: var(--app-text-secondary);
  }

  &__account {
    font-size: 13px;
    font-weight: 500;
    color: var(--app-text);
    letter-spacing: 0.2px;
  }

  &:hover {
    border-color: var(--app-primary-border);
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
  }

  &.is-active {
    background: color-mix(in srgb, var(--app-primary) 7%, var(--app-card-bg));
    border-color: var(--app-primary);
  }

  &:focus-visible {
    outline: 2px solid var(--app-primary);
    outline-offset: 1px;
  }
}

@media (max-width: 1100px) {
  .login-page {
    grid-template-columns: minmax(400px, 42%) minmax(0, 1fr);
  }

  .login-stage {
    padding: 32px 32px 24px;
  }
}

@media (max-width: 960px) {
  .login-page {
    display: block;
  }

  .login-stage {
    display: none;
  }

  .login-pane {
    min-height: 100vh;
    padding: 36px 20px 24px;
  }

  .login-mobile-brand {
    display: flex;
  }
}

@media (max-width: 480px) {
  .login-pane {
    padding: 28px 16px 20px;
  }

  .login-head h1 {
    font-size: 24px;
  }

  .login-pane__theme {
    top: 16px;
    right: 16px;
  }
}
</style>
