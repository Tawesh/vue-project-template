<script setup lang="ts">
import { useTabsStore } from '@/stores'

const tabsStore = useTabsStore()
</script>

<template>
  <router-view v-slot="{ Component, route }">
    <transition name="fade-transform" mode="out-in" appear>
      <keep-alive :include="tabsStore.cachedViews">
        <component :is="Component" :key="route.path" />
      </keep-alive>
    </transition>
  </router-view>
</template>
