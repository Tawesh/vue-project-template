<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMessage, type FormInst, type FormRules } from 'naive-ui'
import AppIcon from '@/components/AppIcon/index.vue'
import logoUrl from '@/assets/images/logo.svg'
import { APP_VERSION, HOME_PATH } from '@/constants'
import { useUserStore } from '@/stores'

defineOptions({ name: 'Login' })

interface DemoAccount {
  label: string
  username: string
  password: string
  desc: string
}

const route = useRoute()
const router = useRouter()
const message = useMessage()
const userStore = useUserStore()

const formRef = ref<FormInst | null>(null)
const loading = ref(false)

const form = reactive({
  username: 'admin',
  password: 'admin123',
})

const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: ['input', 'blur'] }],
  password: [{ required: true, message: '请输入密码', trigger: ['input', 'blur'] }],
}

const demoAccounts: DemoAccount[] = [
  { label: '超级管理员', username: 'admin', password: 'admin123', desc: '全部权限' },
  { label: '运营人员', username: 'operator', password: 'operator123', desc: '部分权限' },
  { label: '普通用户', username: 'user', password: 'user123', desc: '仅工作台' },
]

function fillAccount(account: DemoAccount): void {
  form.username = account.username
  form.password = account.password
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
    await userStore.login({ ...form })
    message.success('登录成功，欢迎回来')
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : HOME_PATH
    await router.replace(redirect.startsWith('/') ? redirect : HOME_PATH)
  } catch {
    // 错误提示由请求拦截器统一弹出
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <section class="login-hero">
      <div class="login-hero__grid" />
      <div class="login-hero__brand">
        <img :src="logoUrl" alt="logo" class="login-hero__logo" />
        <span>Vue Admin Template</span>
      </div>

      <div class="login-hero__content">
        <span class="login-hero__badge">企业级中后台解决方案</span>
        <h1 class="login-hero__title">开箱即用的<br />后台管理模版</h1>
        <p class="login-hero__desc">
          Vue 3 + TypeScript + Vite + Naive UI，内置权限体系、动态路由、Mock 数据与完整 CRUD
          示例，让二次开发更快一步。
        </p>
        <ul class="login-hero__features">
          <li>
            <span class="login-hero__feature-icon"><AppIcon name="ShieldCheckmarkOutline" :size="18" /></span>
            <div>
              <strong>细粒度权限控制</strong>
              <p>基于角色与权限标识的动态菜单、路由守卫和按钮级鉴权</p>
            </div>
          </li>
          <li>
            <span class="login-hero__feature-icon"><AppIcon name="LayersOutline" :size="18" /></span>
            <div>
              <strong>清晰的企业级架构</strong>
              <p>api / stores / router / layouts / views 分层明确，约定大于配置</p>
            </div>
          </li>
          <li>
            <span class="login-hero__feature-icon"><AppIcon name="PulseOutline" :size="18" /></span>
            <div>
              <strong>前后端并行开发</strong>
              <p>内置 axios Mock 适配器，一键切换真实后端接口</p>
            </div>
          </li>
        </ul>
      </div>

      <p class="login-hero__footer">© 2026 Vue Admin Template · v{{ APP_VERSION }}</p>
    </section>

    <section class="login-panel">
      <div class="login-card">
        <div class="login-card__head">
          <h2>欢迎回来</h2>
          <p>登录您的管理后台账号</p>
        </div>

        <n-form
          ref="formRef"
          :model="form"
          :rules="rules"
          size="large"
          :show-label="false"
          @keyup.enter="handleLogin"
        >
          <n-form-item path="username">
            <n-input v-model:value="form.username" placeholder="请输入用户名" clearable>
              <template #prefix>
                <AppIcon name="PersonOutline" :size="16" />
              </template>
            </n-input>
          </n-form-item>
          <n-form-item path="password">
            <n-input
              v-model:value="form.password"
              type="password"
              placeholder="请输入密码"
              show-password-on="click"
            >
              <template #prefix>
                <AppIcon name="LockClosedOutline" :size="16" />
              </template>
            </n-input>
          </n-form-item>

          <n-button type="primary" size="large" block :loading="loading" @click="handleLogin">
            登 录
          </n-button>
        </n-form>

        <div class="login-demo">
          <div class="login-demo__title">
            <span>演示账号</span>
            <small>点击快速填充</small>
          </div>
          <div class="login-demo__list">
            <button
              v-for="account in demoAccounts"
              :key="account.username"
              type="button"
              class="demo-chip"
              :class="{ 'is-active': form.username === account.username }"
              @click="fillAccount(account)"
            >
              <span class="demo-chip__label">{{ account.label }}</span>
              <span class="demo-chip__meta">{{ account.username }} / {{ account.desc }}</span>
            </button>
          </div>
        </div>
      </div>
      <p class="login-panel__version">Vue Admin Template v{{ APP_VERSION }}</p>
    </section>
  </div>
</template>

<style scoped lang="scss">
.login-page {
  display: flex;
  width: 100%;
  min-height: 100vh;
  background: var(--app-bg);
}

.login-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 48%;
  max-width: 720px;
  padding: 40px 56px;
  overflow: hidden;
  color: #fff;
  background: #0b1220;
  background-image: radial-gradient(circle at 15% 15%, rgba(37, 99, 235, 0.35), transparent 45%),
    radial-gradient(circle at 85% 80%, rgba(14, 165, 233, 0.22), transparent 45%);

  &__grid {
    position: absolute;
    inset: 0;
    background-image: linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
    background-size: 44px 44px;
    mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.9), transparent 85%);
    pointer-events: none;
  }

  &__brand {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.3px;
  }

  &__logo {
    width: 32px;
    height: 32px;
  }

  &__content {
    position: relative;
    z-index: 1;
    max-width: 480px;
  }

  &__badge {
    display: inline-block;
    padding: 4px 12px;
    margin-bottom: 20px;
    font-size: 12px;
    color: #93c5fd;
    background: rgba(37, 99, 235, 0.16);
    border: 1px solid rgba(96, 165, 250, 0.3);
    border-radius: 999px;
  }

  &__title {
    margin: 0 0 16px;
    font-size: 40px;
    font-weight: 700;
    line-height: 1.25;
    letter-spacing: 0.5px;
  }

  &__desc {
    margin: 0 0 36px;
    font-size: 15px;
    line-height: 1.8;
    color: rgba(255, 255, 255, 0.68);
  }

  &__features {
    display: flex;
    flex-direction: column;
    gap: 20px;

    li {
      display: flex;
      align-items: flex-start;
      gap: 14px;
    }

    strong {
      display: block;
      margin-bottom: 2px;
      font-size: 14px;
      font-weight: 600;
      color: #fff;
    }

    p {
      margin: 0;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.58);
    }
  }

  &__feature-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    flex-shrink: 0;
    color: #93c5fd;
    background: rgba(37, 99, 235, 0.18);
    border: 1px solid rgba(96, 165, 250, 0.25);
    border-radius: 10px;
  }

  &__footer {
    position: relative;
    z-index: 1;
    margin: 0;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.4);
  }
}

.login-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 32px 24px;

  &__version {
    margin: 16px 0 0;
    font-size: 12px;
    color: var(--app-text-secondary);
    letter-spacing: 0.2px;
  }
}

.login-card {
  width: 100%;
  max-width: 400px;
  padding: 36px 32px 28px;
  background: var(--app-card-bg);
  border: 1px solid var(--app-border);
  border-radius: 16px;
  box-shadow: 0 12px 40px rgba(15, 23, 42, 0.08);

  &__head {
    margin-bottom: 28px;

    h2 {
      margin: 0 0 6px;
      font-size: 24px;
      font-weight: 700;
      color: var(--app-text);
    }

    p {
      margin: 0;
      font-size: 14px;
      color: var(--app-text-secondary);
    }
  }
}

.login-demo {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px dashed var(--app-border);

  &__title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
    font-size: 13px;
    font-weight: 600;
    color: var(--app-text);

    small {
      font-size: 12px;
      font-weight: 400;
      color: var(--app-text-secondary);
    }
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
}

.demo-chip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  text-align: left;
  background: var(--app-tag-bg);
  border: 1px solid var(--app-border);
  border-radius: 8px;
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;

  &__label {
    font-size: 13px;
    font-weight: 500;
    color: var(--app-text);
  }

  &__meta {
    font-size: 12px;
    color: var(--app-text-secondary);
  }

  &:hover {
    border-color: var(--app-primary-border);
  }

  &.is-active {
    background: color-mix(in srgb, var(--app-primary) 8%, transparent);
    border-color: var(--app-primary);
  }
}

@media (max-width: 960px) {
  .login-hero {
    display: none;
  }
}
</style>
