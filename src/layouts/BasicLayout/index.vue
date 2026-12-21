<script setup lang="ts">
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore, useTabsStore } from '@/stores'
import AppMain from './components/AppMain.vue'
import Header from './components/Header/index.vue'
import Sidebar from './components/Sidebar/index.vue'
import TagsView from './components/TagsView/index.vue'

const route = useRoute()
const appStore = useAppStore()
const tabsStore = useTabsStore()

// 路由变化时记录标签页（含查询参数变化时更新 fullPath）
watch(
  () => route.fullPath,
  () => {
    tabsStore.addView(route)
  },
  { immediate: true },
)
</script>

<template>
  <div class="app-wrapper">
    <Sidebar />
    <div class="app-wrapper__body">
      <Header />
      <TagsView />
      <main class="app-wrapper__content">
        <AppMain />
      </main>
    </div>
  </div>
</template>

<style scoped lang="scss">
.app-wrapper {
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--app-bg);

  &__body {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
    height: 100%;
  }

  &__content {
    flex: 1;
    min-height: 0;
    padding: 16px;
    overflow: auto;
    background: var(--app-bg);
  }
}
</style>
