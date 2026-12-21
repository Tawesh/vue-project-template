<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores'
import logoUrl from '@/assets/images/logo.svg'

const router = useRouter()
const appStore = useAppStore()
</script>

<template>
  <div class="sidebar-logo" :class="{ 'is-collapsed': appStore.sidebarCollapsed }" @click="router.push('/')">
    <img :src="logoUrl" alt="logo" class="sidebar-logo__img" />
    <transition name="fade">
      <span v-show="!appStore.sidebarCollapsed" class="sidebar-logo__title">{{ appStore.title }}</span>
    </transition>
  </div>
</template>

<style scoped lang="scss">
.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  height: var(--app-header-height);
  padding: 0 16px;
  flex-shrink: 0;
  cursor: pointer;
  overflow: hidden;
  white-space: nowrap;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);

  &.is-collapsed {
    padding: 0;
    justify-content: center;
  }

  &__img {
    width: 30px;
    height: 30px;
    flex-shrink: 0;
  }

  &__title {
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.2px;
    color: #fff;
  }
}
</style>
