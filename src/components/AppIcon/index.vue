<script setup lang="ts">
import { computed, type Component } from 'vue'
import { iconMap } from './icons'

const props = withDefaults(
  defineProps<{
    /** 图标名称，对应 icons.ts 中注册的名称 */
    name?: string
    size?: number | string
    color?: string
  }>(),
  { name: '', size: 18, color: undefined },
)

const icon = computed<Component | undefined>(() => (props.name ? iconMap[props.name] : undefined))
</script>

<template>
  <n-icon v-if="icon" :component="icon" :size="size" :color="color" />
  <n-icon v-else :size="size" :color="color">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="4" y="4" width="16" height="16" rx="3" />
    </svg>
  </n-icon>
</template>
