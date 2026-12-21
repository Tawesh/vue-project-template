<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import type { EChartsOption } from 'echarts'
import { echarts, type EChartsInstance } from '@/plugins/echarts'
import { useAppStore } from '@/stores/modules/app'

const props = withDefaults(
  defineProps<{
    /** ECharts 配置项 */
    option: EChartsOption
    /** 图表高度，默认 300px */
    height?: string
  }>(),
  { height: '300px' },
)

const appStore = useAppStore()
const containerRef = ref<HTMLDivElement>()
let chart: EChartsInstance | null = null

function renderChart(): void {
  if (!containerRef.value) return
  if (!chart) chart = echarts.init(containerRef.value)
  chart.setOption(props.option, true)
}

function disposeChart(): void {
  chart?.dispose()
  chart = null
}

watch(
  () => props.option,
  () => renderChart(),
  { deep: true },
)

// 切换主题后重建实例，让图表重新读取主题适配后的 option
watch(
  () => appStore.theme,
  () => {
    disposeChart()
    void nextTick(() => renderChart())
  },
)

useResizeObserver(containerRef, () => {
  chart?.resize()
})

onMounted(() => renderChart())
onBeforeUnmount(() => disposeChart())
</script>

<template>
  <div ref="containerRef" class="echart-container" :style="{ height }" />
</template>

<style scoped lang="scss">
.echart-container {
  width: 100%;
}
</style>
