<script setup lang="ts">
import { computed, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { MenuOption } from 'naive-ui'
import AppIcon from '@/components/AppIcon/index.vue'
import { useAppStore, usePermissionStore } from '@/stores'
import type { AppRouteRecordRaw } from '@/types'
import SidebarLogo from './SidebarLogo.vue'

interface MenuNode {
  key: string
  label: string
  icon?: string
  children?: MenuNode[]
}

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const permissionStore = usePermissionStore()

function resolvePath(basePath: string, path: string): string {
  const full = path.startsWith('/')
    ? path
    : (basePath.replace(/\/$/, '') + '/' + path).replace(/\/+/g, '/')
  return full.length > 1 ? full.replace(/\/$/, '') : full
}

/** 将路由表转换为菜单节点：单个可见子路由默认提升为一级菜单 */
function buildMenuNodes(routes: AppRouteRecordRaw[], basePath = ''): MenuNode[] {
  const nodes: MenuNode[] = []
  routes.forEach((item) => {
    if (item.meta?.hidden) return
    const meta = item.meta ?? {}
    const fullPath = resolvePath(basePath, item.path)
    const children = (item.children ?? []).filter((child) => !child.meta?.hidden)

    if (children.length === 0) {
      if (meta.title) nodes.push({ key: fullPath, label: meta.title, icon: meta.icon })
      return
    }

    if (children.length === 1 && !meta.alwaysShow) {
      const promoted = buildMenuNodes(children, fullPath)
      const first = promoted[0]
      if (promoted.length === 1 && first && !first.children) {
        nodes.push({
          ...first,
          label: first.label || meta.title || '',
          icon: first.icon || meta.icon,
        })
        return
      }
      if (promoted.length > 0) {
        nodes.push({ key: fullPath, label: meta.title ?? '', icon: meta.icon, children: promoted })
        return
      }
      return
    }

    const subNodes = buildMenuNodes(children, fullPath)
    if (subNodes.length > 0) {
      nodes.push({ key: fullPath, label: meta.title ?? '', icon: meta.icon, children: subNodes })
    }
  })
  return nodes
}

function toMenuOptions(nodes: MenuNode[]): MenuOption[] {
  return nodes.map((node) => ({
    key: node.key,
    label: node.label,
    icon: node.icon ? () => h(AppIcon, { name: node.icon, size: 18 }) : undefined,
    children: node.children ? toMenuOptions(node.children) : undefined,
  }))
}

const menuOptions = computed<MenuOption[]>(() => toMenuOptions(buildMenuNodes(permissionStore.routes)))
const activeMenu = computed(() => (route.meta.activeMenu as string | undefined) || route.path)

function handleSelect(key: string | number): void {
  const path = String(key)
  if (path !== route.path) void router.push(path)
}
</script>

<template>
  <aside class="sidebar" :class="{ 'is-collapsed': appStore.sidebarCollapsed }">
    <SidebarLogo />
    <div class="sidebar__menu">
      <n-menu
        :value="activeMenu"
        :options="menuOptions"
        :collapsed="appStore.sidebarCollapsed"
        :collapsed-width="64"
        :collapsed-icon-size="20"
        :indent="20"
        inverted
        @update:value="handleSelect"
      />
    </div>
  </aside>
</template>

<style scoped lang="scss">
.sidebar {
  display: flex;
  flex-direction: column;
  width: var(--app-sidebar-width);
  height: 100%;
  flex-shrink: 0;
  background: var(--app-sidebar-bg);
  transition: width 0.25s ease;
  overflow: hidden;

  &.is-collapsed {
    width: var(--app-sidebar-collapsed-width);
  }

  &__menu {
    flex: 1;
    overflow-x: hidden;
    overflow-y: auto;
    padding: 8px 0 12px;
  }

  :deep(.n-menu-item-content) {
    border-radius: 8px;
    margin: 0 8px;
  }

  :deep(.n-menu-item-content-header) {
    font-size: 14px;
  }

  :deep(.n-menu--collapsed .n-menu-item-content) {
    margin: 0 8px;
  }
}
</style>
