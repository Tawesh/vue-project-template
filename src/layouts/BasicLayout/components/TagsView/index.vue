<script setup lang="ts">
import {
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import { useRoute, useRouter, type RouteLocationNormalized } from 'vue-router'
import AppIcon from '@/components/AppIcon/index.vue'
import { HOME_PATH } from '@/constants'
import { usePermissionStore, useTabsStore, type TabView } from '@/stores'
import type { AppRouteRecordRaw } from '@/types'

const route = useRoute()
const router = useRouter()
const tabsStore = useTabsStore()
const permissionStore = usePermissionStore()

const scrollRef = ref<HTMLDivElement>()
const menuVisible = ref(false)
const menuLeft = ref(0)
const menuTop = ref(0)
const selectedTag = ref<TabView | null>(null)

const MENU_WIDTH = 136
const MENU_HEIGHT = 152

function resolvePath(basePath: string, path: string): string {
  const full = path.startsWith('/')
    ? path
    : (basePath.replace(/\/$/, '') + '/' + path).replace(/\/+/g, '/')
  return full.length > 1 ? full.replace(/\/$/, '') : full
}

/** 收集配置了 affix 的固定标签路径 */
function collectAffixPaths(routes: AppRouteRecordRaw[], basePath = ''): string[] {
  const paths: string[] = []
  routes.forEach((item) => {
    const fullPath = resolvePath(basePath, item.path)
    if (item.meta?.affix && !item.meta.hidden) paths.push(fullPath)
    if (item.children?.length) paths.push(...collectAffixPaths(item.children, fullPath))
  })
  return paths
}

function initAffixViews(): void {
  const paths = Array.from(new Set(collectAffixPaths(permissionStore.routes)))
  paths.forEach((path) => {
    const resolved = router.resolve(path)
    if (resolved.name) {
      tabsStore.addView(resolved as unknown as RouteLocationNormalized)
    }
  })
}

watch(() => permissionStore.routes, initAffixViews, { immediate: true })

const isActive = (tag: TabView): boolean => tag.path === route.path

function goTo(tag: TabView): void {
  if (!isActive(tag)) void router.push(tag.fullPath)
}

function closeTag(tag: TabView): void {
  if (tag.affix) return
  const wasActive = isActive(tag)
  const index = tabsStore.visitedViews.findIndex((item) => item.path === tag.path)
  tabsStore.removeView(tag.path)
  if (wasActive) {
    const next =
      tabsStore.visitedViews[index] ||
      tabsStore.visitedViews[index - 1] ||
      tabsStore.visitedViews[tabsStore.visitedViews.length - 1]
    void router.push(next ? next.fullPath : HOME_PATH)
  }
}

function refreshTag(tag: TabView): void {
  tabsStore.removeCachedView(tag.name)
  void router.replace('/redirect' + tag.fullPath)
}

function closeOthers(tag: TabView): void {
  tabsStore.removeOtherViews(tag.path)
  if (route.path !== tag.path && !route.meta.affix) {
    void router.push(tag.fullPath)
  }
}

function closeAll(): void {
  tabsStore.removeAllViews()
  const remain = tabsStore.visitedViews[0]
  if (!remain) {
    void router.push(HOME_PATH)
  } else if (route.path !== remain.path) {
    void router.push(remain.fullPath)
  }
}

function openMenu(tag: TabView, event: MouseEvent): void {
  selectedTag.value = tag
  menuLeft.value = Math.max(4, Math.min(event.clientX, window.innerWidth - MENU_WIDTH - 8))
  menuTop.value = Math.max(4, Math.min(event.clientY, window.innerHeight - MENU_HEIGHT - 8))
  menuVisible.value = true
}

function closeMenu(): void {
  menuVisible.value = false
}

function handleMenuCommand(command: 'refresh' | 'close' | 'closeOthers' | 'closeAll'): void {
  const tag = selectedTag.value
  if (!tag) return
  closeMenu()
  if (command === 'refresh') refreshTag(tag)
  else if (command === 'close') closeTag(tag)
  else if (command === 'closeOthers') closeOthers(tag)
  else closeAll()
}

function handleWheel(event: WheelEvent): void {
  const el = scrollRef.value
  if (!el) return
  const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX
  if (delta !== 0) {
    event.preventDefault()
    el.scrollLeft += delta
  }
}

function scrollToActive(): void {
  void nextTick(() => {
    const el = scrollRef.value?.querySelector('.tag-item.is-active') as HTMLElement | null
    el?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' })
  })
}

watch(
  () => route.path,
  () => scrollToActive(),
  { immediate: true },
)

onMounted(() => {
  document.addEventListener('click', closeMenu)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', closeMenu)
})
</script>

<template>
  <div class="tags-view">
    <div ref="scrollRef" class="tags-view__scroll" @wheel="handleWheel">
      <div
        v-for="tag in tabsStore.visitedViews"
        :key="tag.path"
        class="tag-item"
        :class="{ 'is-active': isActive(tag) }"
        @click="goTo(tag)"
        @contextmenu.prevent="openMenu(tag, $event)"
      >
        <span class="tag-item__dot" />
        <span class="tag-item__title">{{ tag.title }}</span>
        <button
          v-if="!tag.affix"
          type="button"
          class="tag-item__close"
          aria-label="关闭标签"
          @click.stop="closeTag(tag)"
        >
          <AppIcon name="CloseOutline" :size="12" />
        </button>
      </div>
    </div>

    <ul
      v-show="menuVisible"
      class="tags-context-menu"
      :style="{ left: menuLeft + 'px', top: menuTop + 'px' }"
      @click.stop
    >
      <li @click="handleMenuCommand('refresh')">
        <AppIcon name="RefreshOutline" :size="14" />刷新当前
      </li>
      <li :class="{ 'is-disabled': selectedTag?.affix }" @click="handleMenuCommand('close')">
        <AppIcon name="CloseOutline" :size="14" />关闭当前
      </li>
      <li @click="handleMenuCommand('closeOthers')">
        <AppIcon name="LayersOutline" :size="14" />关闭其他
      </li>
      <li @click="handleMenuCommand('closeAll')">
        <AppIcon name="TrashOutline" :size="14" />关闭全部
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
.tags-view {
  position: relative;
  height: var(--app-tags-height);
  flex-shrink: 0;
  background: var(--app-header-bg);
  border-bottom: 1px solid var(--app-border);

  &__scroll {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 100%;
    padding: 0 12px;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }
}

.tag-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 10px;
  flex-shrink: 0;
  font-size: 12px;
  color: var(--app-text-secondary);
  background: var(--app-tag-bg);
  border: 1px solid var(--app-border);
  border-radius: 6px;
  cursor: pointer;
  user-select: none;
  transition: color 0.2s, background-color 0.2s, border-color 0.2s;

  &:hover {
    color: var(--app-primary);
    border-color: var(--app-primary-border);
  }

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.45;
  }

  &__title {
    line-height: 1;
  }

  &__close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    margin-right: -4px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: inherit;
    cursor: pointer;
    transition: background-color 0.2s, color 0.2s;

    &:hover {
      background: var(--app-primary);
      color: #fff;
    }
  }

  &.is-active {
    color: #fff;
    background: var(--app-primary);
    border-color: var(--app-primary);

    .tag-item__dot {
      opacity: 1;
    }

    .tag-item__close:hover {
      background: rgba(255, 255, 255, 0.25);
    }
  }
}

.tags-context-menu {
  position: fixed;
  z-index: 3000;
  margin: 0;
  padding: 6px;
  list-style: none;
  min-width: 128px;
  background: var(--app-card-bg);
  border: 1px solid var(--app-border);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14);

  li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    font-size: 13px;
    color: var(--app-text);
    border-radius: 6px;
    cursor: pointer;

    &:hover {
      background: var(--app-hover-bg);
      color: var(--app-primary);
    }

    &.is-disabled {
      opacity: 0.4;
      cursor: not-allowed;

      &:hover {
        background: transparent;
        color: var(--app-text);
      }
    }
  }
}
</style>
