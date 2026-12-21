<script setup lang="ts">
import { useRouter } from 'vue-router'
import AppIcon from '@/components/AppIcon/index.vue'
import { HOME_PATH } from '@/constants'

defineOptions({ name: 'ForbiddenPage' })

const router = useRouter()
</script>

<template>
  <div class="error-page">
    <div class="error-page__icon">
      <AppIcon name="BanOutline" :size="40" />
    </div>
    <div class="error-page__code">403</div>
    <h1 class="error-page__title">抱歉，您无权访问该页面</h1>
    <p class="error-page__desc">当前账号没有访问此页面的权限，如需访问请联系管理员开通。</p>
    <div class="error-page__actions">
      <n-button type="primary" @click="router.replace(HOME_PATH)">返回首页</n-button>
      <n-button @click="router.back()">返回上一页</n-button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.error-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
  text-align: center;
  background: var(--app-bg);

  &__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 84px;
    height: 84px;
    margin-bottom: 20px;
    border-radius: 24px;
    color: var(--app-primary);
    background: color-mix(in srgb, var(--app-primary) 12%, transparent);
  }

  &__code {
    font-size: 64px;
    font-weight: 800;
    line-height: 1;
    letter-spacing: 4px;
    color: var(--app-text);
  }

  &__title {
    margin: 16px 0 8px;
    font-size: 20px;
    font-weight: 600;
    color: var(--app-text);
  }

  &__desc {
    margin: 0 0 24px;
    font-size: 14px;
    color: var(--app-text-secondary);
  }

  &__actions {
    display: flex;
    gap: 12px;
  }
}
</style>
