<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { HOME_PATH } from '@/constants'

interface CrumbItem {
  title: string
  path: string
}

const route = useRoute()
const router = useRouter()

const crumbs = computed<CrumbItem[]>(() => {
  const list: CrumbItem[] = []
  route.matched.forEach((item) => {
    const title = item.meta?.title
    if (!title || item.meta?.breadcrumb === false) return
    const last = list[list.length - 1]
    if (last && last.title === title) {
      last.path = item.path || last.path
      return
    }
    list.push({ title, path: item.path || '/' })
  })
  if (list.length === 0) return []
  const first = list[0]
  if (first && first.title !== '工作台' && first.path !== HOME_PATH) {
    list.unshift({ title: '工作台', path: HOME_PATH })
  }
  return list
})

function handleClick(crumb: CrumbItem, index: number): void {
  if (index === crumbs.value.length - 1) return
  if (crumb.path) void router.push(crumb.path)
}
</script>

<template>
  <n-breadcrumb class="app-breadcrumb">
    <n-breadcrumb-item
      v-for="(crumb, index) in crumbs"
      :key="crumb.title + index"
    >
      <span
        class="app-breadcrumb__item"
        :class="{ 'is-link': index !== crumbs.length - 1 }"
        @click="handleClick(crumb, index)"
      >
        {{ crumb.title }}
      </span>
    </n-breadcrumb-item>
  </n-breadcrumb>
</template>

<style scoped lang="scss">
.app-breadcrumb {
  &__item {
    color: var(--app-text-secondary);
    font-size: 14px;

    &.is-link {
      cursor: pointer;
      transition: color 0.2s;

      &:hover {
        color: var(--app-primary);
      }
    }
  }
}
</style>
