<script setup lang="ts">
import { computed, h } from 'vue'
import { useRouter } from 'vue-router'
import { useDialog, useMessage, type DropdownOption } from 'naive-ui'
import AppIcon from '@/components/AppIcon/index.vue'
import { usePermissionStore, useTabsStore, useUserStore } from '@/stores'

const router = useRouter()
const dialog = useDialog()
const message = useMessage()
const userStore = useUserStore()
const tabsStore = useTabsStore()
const permissionStore = usePermissionStore()

const options = computed<DropdownOption[]>(() => [
  {
    key: 'tenant',
    label: '当前租户：' + (userStore.tenantName || userStore.tenantCode || '未选择'),
    disabled: true,
    icon: () => h(AppIcon, { name: 'BusinessOutline', size: 16 }),
  },
  { type: 'divider', key: 'divider-tenant' },
  {
    label: '个人中心',
    key: 'profile',
    icon: () => h(AppIcon, { name: 'PersonCircleOutline', size: 16 }),
  },
  { type: 'divider', key: 'divider' },
  {
    label: '退出登录',
    key: 'logout',
    icon: () => h(AppIcon, { name: 'LogOutOutline', size: 16 }),
  },
])

const roleLabel = computed(() => {
  const roles = userStore.roles
  if (roles.includes('admin')) return '超级管理员'
  if (roles.includes('operator')) return '运营人员'
  if (roles.includes('common')) return '普通用户'
  return roles[0] || '用户'
})

const avatarText = computed(() => userStore.nickname.slice(0, 1).toUpperCase() || 'U')

function handleLogout(): void {
  dialog.warning({
    title: '退出登录',
    content: '确定要退出当前账号吗？',
    positiveText: '退出',
    negativeText: '取消',
    onPositiveClick: async () => {
      await userStore.logout()
      tabsStore.reset()
      permissionStore.resetRoutes()
      message.success('已退出登录')
      await router.replace('/login')
    },
  })
}

function handleSelect(key: string): void {
  if (key === 'profile') {
    void router.push('/profile')
  } else if (key === 'logout') {
    handleLogout()
  }
}
</script>

<template>
  <n-dropdown :options="options" trigger="click" placement="bottom-end" @select="handleSelect">
    <div class="user-trigger">
      <n-avatar round :size="32" class="user-trigger__avatar">{{ avatarText }}</n-avatar>
      <div class="user-trigger__meta">
        <span class="user-trigger__name">{{ userStore.nickname || '未登录' }}</span>
        <span class="user-trigger__role">{{ roleLabel }}</span>
      </div>
      <AppIcon name="ChevronForwardOutline" :size="13" class="user-trigger__arrow" />
    </div>
  </n-dropdown>
</template>

<style scoped lang="scss">
.user-trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: var(--app-hover-bg);
  }

  &__avatar {
    background: linear-gradient(135deg, #2563eb, #60a5fa);
    color: #fff;
    font-weight: 600;
    flex-shrink: 0;
  }

  &__meta {
    display: flex;
    flex-direction: column;
    line-height: 1.25;
  }

  &__name {
    font-size: 13px;
    font-weight: 600;
    color: var(--app-text);
  }

  &__role {
    font-size: 12px;
    color: var(--app-text-secondary);
  }

  &__arrow {
    transform: rotate(90deg);
    color: var(--app-text-secondary);
  }
}

@media (max-width: 640px) {
  .user-trigger__meta {
    display: none;
  }
}
</style>
