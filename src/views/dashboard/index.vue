<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { EChartsOption } from 'echarts'
import AppIcon from '@/components/AppIcon/index.vue'
import EChart from '@/components/EChart/index.vue'
import { getDashboardOverview } from '@/api/modules/dashboard'
import { useAppStore, useUserStore } from '@/stores'
import type { DashboardOverview } from '@/types'

defineOptions({ name: 'DashboardIndex' })

const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()

const loading = ref(true)
const overview = ref<DashboardOverview | null>(null)

const isDark = computed(() => appStore.theme === 'dark')
const axisTextColor = computed(() => (isDark.value ? '#a3a3a3' : '#6b7280'))
const splitLineColor = computed(() => (isDark.value ? 'rgba(255, 255, 255, 0.08)' : '#eef2f7'))
const cardBg = computed(() => (isDark.value ? '#18181c' : '#ffffff'))

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 9) return '早上好'
  if (hour < 12) return '上午好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const todayText = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'long',
}).format(new Date())

const monthText = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: 'long',
}).format(new Date())

interface QuickAction {
  label: string
  desc: string
  icon: string
  color: string
  path: string
  permission: string
}

const allQuickActions: QuickAction[] = [
  { label: '用户管理', desc: '维护系统用户与角色', icon: 'PeopleOutline', color: '#2563eb', path: '/system/user', permission: 'system:user:list' },
  { label: '角色管理', desc: '配置角色与权限分配', icon: 'ShieldCheckmarkOutline', color: '#0ea5e9', path: '/system/role', permission: 'system:role:list' },
  { label: '菜单管理', desc: '管理菜单与权限标识', icon: 'MenuOutline', color: '#f59e0b', path: '/system/menu', permission: 'system:menu:list' },
  { label: '字典管理', desc: '维护系统数据字典', icon: 'BookOutline', color: '#8b5cf6', path: '/system/dict', permission: 'system:dict:list' },
]

const quickActions = computed(() =>
  allQuickActions.filter((item) => userStore.hasPermission(item.permission)),
)

const sourceTotal = computed(() =>
  (overview.value?.sources ?? []).reduce((sum, item) => sum + item.value, 0),
)

const visitOption = computed<EChartsOption>(() => {
  const trend = overview.value?.visitTrend
  return {
    tooltip: { trigger: 'axis' },
    legend: {
      data: ['访问量', '订单量'],
      top: 0,
      right: 0,
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { color: axisTextColor.value },
    },
    grid: { left: 8, right: 12, top: 44, bottom: 0, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trend?.dates ?? [],
      axisLine: { lineStyle: { color: splitLineColor.value } },
      axisTick: { show: false },
      axisLabel: { color: axisTextColor.value },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: axisTextColor.value },
      splitLine: { lineStyle: { color: splitLineColor.value } },
    },
    series: [
      {
        name: '访问量',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        data: trend?.visits ?? [],
        lineStyle: { width: 3, color: '#2563eb' },
        itemStyle: { color: '#2563eb' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(37, 99, 235, 0.22)' },
              { offset: 1, color: 'rgba(37, 99, 235, 0.01)' },
            ],
          },
        },
      },
      {
        name: '订单量',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        data: trend?.orders ?? [],
        lineStyle: { width: 2.5, color: '#0ea5e9' },
        itemStyle: { color: '#0ea5e9' },
      },
    ],
  }
})

const sourceOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
  legend: {
    bottom: 0,
    icon: 'circle',
    itemWidth: 8,
    itemHeight: 8,
    textStyle: { color: axisTextColor.value },
  },
  color: ['#2563eb', '#0ea5e9', '#f59e0b', '#8b5cf6', '#10b981'],
  series: [
    {
      name: '流量来源',
      type: 'pie',
      radius: ['54%', '74%'],
      center: ['50%', '43%'],
      avoidLabelOverlap: true,
      itemStyle: { borderRadius: 6, borderColor: cardBg.value, borderWidth: 2 },
      label: { show: false },
      emphasis: { scale: true, scaleSize: 4 },
      data: overview.value?.sources ?? [],
    },
  ],
}))

async function loadData(): Promise<void> {
  loading.value = true
  try {
    overview.value = await getDashboardOverview()
  } catch {
    // 错误提示由请求拦截器统一处理
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<template>
  <div class="dashboard">
    <section class="welcome-card">
      <div>
        <h2 class="welcome-card__title">{{ greeting }}，{{ userStore.nickname }}</h2>
        <p class="welcome-card__desc">{{ todayText }} · 这是您的今日工作概览</p>
      </div>
      <div class="welcome-card__chips">
        <span class="welcome-card__chip"><AppIcon name="ShieldOutline" :size="14" />{{ userStore.isAdmin ? '超级管理员' : '普通成员' }}</span>
        <span class="welcome-card__chip"><AppIcon name="TimeOutline" :size="14" />{{ monthText }}</span>
      </div>
    </section>

    <n-spin :show="loading">
      <div class="stat-grid">
        <div v-for="stat in overview?.stats ?? []" :key="stat.key" class="stat-card app-card">
          <div class="stat-card__head">
            <span class="stat-card__title">{{ stat.title }}</span>
            <span class="stat-card__icon" :style="{ background: stat.color + '1a', color: stat.color }">
              <AppIcon :name="stat.icon" :size="20" />
            </span>
          </div>
          <div class="stat-card__value">{{ stat.value }}</div>
          <div class="stat-card__foot">
            <span class="stat-card__delta" :class="stat.delta >= 0 ? 'is-up' : 'is-down'">
              <AppIcon :name="stat.delta >= 0 ? 'TrendingUpOutline' : 'TrendingDownOutline'" :size="14" />
              {{ stat.delta >= 0 ? '+' : '' }}{{ stat.delta }}%
            </span>
            <span class="stat-card__compare">较上周</span>
          </div>
        </div>
      </div>

      <div class="chart-grid">
        <div class="app-card chart-card">
          <div class="chart-card__head">
            <div>
              <h3>访问趋势</h3>
              <p>近 7 天站点访问量与订单量变化</p>
            </div>
          </div>
          <EChart :option="visitOption" height="300px" />
        </div>
        <div class="app-card chart-card">
          <div class="chart-card__head">
            <div>
              <h3>流量来源</h3>
              <p>各渠道访问占比</p>
            </div>
          </div>
          <div class="donut-wrap">
            <EChart :option="sourceOption" height="300px" />
            <div class="donut-center">
              <strong>{{ sourceTotal.toLocaleString('zh-CN') }}</strong>
              <span>总访问量</span>
            </div>
          </div>
        </div>
      </div>

      <div class="bottom-grid">
        <div class="app-card panel">
          <div class="panel__head">
            <h3>待办事项</h3>
            <span class="panel__count">{{ (overview?.todos ?? []).filter((item) => !item.done).length }} 项待处理</span>
          </div>
          <ul class="todo-list">
            <li v-for="todo in overview?.todos ?? []" :key="todo.id" class="todo-item">
              <n-checkbox v-model:checked="todo.done">
                <span class="todo-item__title" :class="{ 'is-done': todo.done }">{{ todo.title }}</span>
              </n-checkbox>
              <span class="todo-item__time">{{ todo.time }}</span>
            </li>
          </ul>
        </div>

        <div class="app-card panel">
          <div class="panel__head">
            <h3>快捷操作</h3>
          </div>
          <div class="quick-grid">
            <button
              v-for="action in quickActions"
              :key="action.path"
              type="button"
              class="quick-item"
              @click="router.push(action.path)"
            >
              <span class="quick-item__icon" :style="{ background: action.color + '1a', color: action.color }">
                <AppIcon :name="action.icon" :size="20" />
              </span>
              <span class="quick-item__text">
                <strong>{{ action.label }}</strong>
                <small>{{ action.desc }}</small>
              </span>
            </button>
          </div>
        </div>

        <div class="app-card panel">
          <div class="panel__head">
            <h3>最新动态</h3>
          </div>
          <n-timeline class="activity-timeline">
            <n-timeline-item
              v-for="item in overview?.activities ?? []"
              :key="item.id"
              :type="item.type"
              :title="item.title"
              :content="item.time"
            />
          </n-timeline>
        </div>
      </div>
    </n-spin>
  </div>
</template>

<style scoped lang="scss">
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.welcome-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 24px;
  color: #fff;
  background: linear-gradient(120deg, #1d4ed8 0%, #2563eb 48%, #0ea5e9 100%);
  border-radius: 14px;
  box-shadow: 0 8px 24px rgba(37, 99, 235, 0.22);

  &__title {
    margin: 0 0 6px;
    font-size: 20px;
    font-weight: 600;
  }

  &__desc {
    margin: 0;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.78);
  }

  &__chips {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  &__chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    font-size: 12px;
    color: #fff;
    background: rgba(255, 255, 255, 0.14);
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 999px;
    white-space: nowrap;
  }
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.stat-card {
  padding: 18px 20px;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 12px;
  }

  &__title {
    font-size: 13px;
    color: var(--app-text-secondary);
  }

  &__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border-radius: 10px;
  }

  &__value {
    font-size: 26px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: 0.3px;
    color: var(--app-text);
  }

  &__foot {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 10px;
    font-size: 12px;
  }

  &__delta {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    font-weight: 600;

    &.is-up {
      color: #16a34a;
    }

    &.is-down {
      color: #dc2626;
    }
  }

  &__compare {
    color: var(--app-text-secondary);
  }
}

.chart-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);
  gap: 16px;
  margin-top: 16px;
}

.chart-card {
  padding: 18px 20px 12px;

  &__head {
    margin-bottom: 8px;

    h3 {
      margin: 0 0 4px;
      font-size: 15px;
      font-weight: 600;
      color: var(--app-text);
    }

    p {
      margin: 0;
      font-size: 12px;
      color: var(--app-text-secondary);
    }
  }
}

.donut-wrap {
  position: relative;
}

.donut-center {
  position: absolute;
  top: 43%;
  left: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform: translate(-50%, -50%);
  pointer-events: none;

  strong {
    font-size: 22px;
    font-weight: 700;
    color: var(--app-text);
  }

  span {
    margin-top: 2px;
    font-size: 12px;
    color: var(--app-text-secondary);
  }
}

.bottom-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr) minmax(0, 1.3fr);
  gap: 16px;
  margin-top: 16px;
}

.panel {
  padding: 18px 20px;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;

    h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      color: var(--app-text);
    }
  }

  &__count {
    font-size: 12px;
    color: var(--app-text-secondary);
  }
}

.todo-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.todo-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  font-size: 13px;

  :deep(.n-checkbox) {
    align-items: flex-start;
  }

  :deep(.n-checkbox__label) {
    white-space: normal;
    line-height: 1.5;
  }

  &__title {
    color: var(--app-text);

    &.is-done {
      color: var(--app-text-secondary);
      text-decoration: line-through;
    }
  }

  &__time {
    flex-shrink: 0;
    font-size: 12px;
    color: var(--app-text-secondary);
  }
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.quick-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  text-align: left;
  background: var(--app-tag-bg);
  border: 1px solid var(--app-border);
  border-radius: 10px;
  cursor: pointer;
  transition: border-color 0.2s, transform 0.2s;

  &:hover {
    border-color: var(--app-primary-border);
    transform: translateY(-1px);
  }

  &__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    flex-shrink: 0;
    border-radius: 9px;
  }

  &__text {
    display: flex;
    flex-direction: column;
    min-width: 0;

    strong {
      font-size: 13px;
      font-weight: 600;
      color: var(--app-text);
    }

    small {
      font-size: 12px;
      color: var(--app-text-secondary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
}

.activity-timeline {
  padding-top: 4px;
}

@media (max-width: 1200px) {
  .stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .bottom-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .bottom-grid > :last-child {
    grid-column: 1 / -1;
  }
}

@media (max-width: 900px) {
  .chart-grid,
  .bottom-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .bottom-grid > :last-child {
    grid-column: auto;
  }

  .welcome-card {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 560px) {
  .stat-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .quick-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
