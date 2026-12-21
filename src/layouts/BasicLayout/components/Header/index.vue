<script setup lang="ts">
import { useFullscreen } from '@vueuse/core'
import AppIcon from '@/components/AppIcon/index.vue'
import { useAppStore } from '@/stores'
import Breadcrumb from './Breadcrumb.vue'
import UserDropdown from './UserDropdown.vue'

const appStore = useAppStore()
const { isFullscreen, toggle: toggleFullscreen } = useFullscreen()
</script>

<template>
  <header class="app-header">
    <div class="app-header__left">
      <n-tooltip trigger="hover">
        <template #trigger>
          <button
            type="button"
            class="header-action"
            :aria-label="appStore.sidebarCollapsed ? '展开侧边栏' : '收起侧边栏'"
            @click="appStore.toggleSidebar()"
          >
            <AppIcon :name="appStore.sidebarCollapsed ? 'AppsOutline' : 'MenuOutline'" :size="20" />
          </button>
        </template>
        {{ appStore.sidebarCollapsed ? '展开侧边栏' : '收起侧边栏' }}
      </n-tooltip>
      <Breadcrumb />
    </div>

    <div class="app-header__right">
      <n-tooltip trigger="hover">
        <template #trigger>
          <button type="button" class="header-action" aria-label="切换全屏" @click="toggleFullscreen()">
            <AppIcon :name="isFullscreen ? 'ContractOutline' : 'ExpandOutline'" :size="19" />
          </button>
        </template>
        {{ isFullscreen ? '退出全屏' : '全屏' }}
      </n-tooltip>

      <n-tooltip trigger="hover">
        <template #trigger>
          <button type="button" class="header-action" aria-label="切换主题" @click="appStore.toggleTheme()">
            <AppIcon :name="appStore.theme === 'dark' ? 'SunnyOutline' : 'MoonOutline'" :size="19" />
          </button>
        </template>
        {{ appStore.theme === 'dark' ? '切换到亮色主题' : '切换到暗色主题' }}
      </n-tooltip>

      <span class="app-header__divider" />
      <UserDropdown />
    </div>
  </header>
</template>

<style scoped lang="scss">
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: var(--app-header-height);
  padding: 0 16px;
  flex-shrink: 0;
  background: var(--app-header-bg);
  border-bottom: 1px solid var(--app-border);

  &__left,
  &__right {
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
  }

  &__right {
    gap: 6px;
    flex-shrink: 0;
  }

  &__divider {
    width: 1px;
    height: 20px;
    margin: 0 6px;
    background: var(--app-border);
  }
}

.header-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--app-text);
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;

  &:hover {
    background: var(--app-hover-bg);
    color: var(--app-primary);
  }
}

@media (max-width: 768px) {
  .app-header :deep(.app-breadcrumb) {
    display: none;
  }
}
</style>
