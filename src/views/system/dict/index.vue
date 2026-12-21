<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { NButton, NPopconfirm, NSwitch, useMessage, type DataTableColumns } from 'naive-ui'
import AppIcon from '@/components/AppIcon/index.vue'
import PageHeader from '@/components/PageHeader/index.vue'
import { deleteDict, getDictPage, updateDict } from '@/api/modules/dict'
import { usePermission } from '@/composables/usePermission'
import { useTable } from '@/composables/useTable'
import type { CommonStatus, DictQuery, SysDict } from '@/types'
import DictFormModal from './components/DictFormModal.vue'

defineOptions({ name: 'SystemDict' })

const message = useMessage()
const { hasPermission } = usePermission()

const { loading, list, query, pagination, fetchData, search, reset } = useTable<SysDict, DictQuery>(
  getDictPage,
  { keyword: '', status: null },
)

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
]

const formVisible = ref(false)
const editingRecord = ref<SysDict | null>(null)

function openCreate(): void {
  editingRecord.value = null
  formVisible.value = true
}

function openEdit(row: SysDict): void {
  editingRecord.value = { ...row }
  formVisible.value = true
}

async function handleStatusChange(row: SysDict, value: boolean): Promise<void> {
  const status: CommonStatus = value ? 1 : 0
  try {
    await updateDict(row.id, { status })
    row.status = status
    message.success(status === 1 ? '字典已启用' : '字典已停用')
  } catch {
    // 失败时保持原状态
  }
}

async function handleDelete(row: SysDict): Promise<void> {
  try {
    await deleteDict(row.id)
    message.success('删除成功')
    await fetchData()
  } catch {
    // 错误提示由请求拦截器统一处理
  }
}

const columns = computed<DataTableColumns<SysDict>>(() => [
  { title: '字典名称', key: 'dictName', minWidth: 150, ellipsis: { tooltip: true } },
  {
    title: '字典类型',
    key: 'dictType',
    minWidth: 180,
    render: (row) => h('code', { class: 'code-text' }, row.dictType),
  },
  {
    title: '状态',
    key: 'status',
    width: 90,
    render: (row) =>
      h(NSwitch, {
        value: row.status === 1,
        size: 'small',
        'onUpdate:value': (value: boolean) => {
          void handleStatusChange(row, value)
        },
      }),
  },
  { title: '备注', key: 'remark', minWidth: 200, ellipsis: { tooltip: true } },
  { title: '创建时间', key: 'createTime', width: 168 },
  {
    title: '操作',
    key: 'actions',
    width: 150,
    fixed: 'right',
    render: (row) => {
      const actions = []
      if (hasPermission('system:dict:edit')) {
        actions.push(
          h(
            NButton,
            { size: 'small', quaternary: true, type: 'primary', onClick: () => openEdit(row) },
            { default: () => '编辑' },
          ),
        )
      }
      if (hasPermission('system:dict:delete')) {
        actions.push(
          h(
            NPopconfirm,
            { onPositiveClick: () => { void handleDelete(row) } },
            {
              trigger: () =>
                h(NButton, { size: 'small', quaternary: true, type: 'error' }, { default: () => '删除' }),
              default: () => '确定删除字典「' + row.dictName + '」吗？',
            },
          ),
        )
      }
      return h('div', { class: 'table-actions' }, actions)
    },
  },
])

function rowKey(row: SysDict): number {
  return row.id
}
</script>

<template>
  <div class="page">
    <PageHeader title="字典管理" description="维护系统通用数据字典类型与启停状态" />

    <div class="filter-card">
      <n-form class="filter-form" inline label-placement="left" :show-feedback="false">
        <n-form-item label="关键词">
          <n-input
            v-model:value="query.keyword"
            placeholder="字典名称 / 类型 / 备注"
            clearable
            style="width: 220px"
            @keyup.enter="search"
          />
        </n-form-item>
        <n-form-item label="状态">
          <n-select v-model:value="query.status" :options="statusOptions" placeholder="全部" clearable style="width: 120px" />
        </n-form-item>
        <n-form-item>
          <n-space>
            <n-button type="primary" @click="search">
              <template #icon><AppIcon name="SearchOutline" :size="16" /></template>
              查询
            </n-button>
            <n-button @click="reset">
              <template #icon><AppIcon name="RefreshOutline" :size="16" /></template>
              重置
            </n-button>
          </n-space>
        </n-form-item>
      </n-form>
    </div>

    <div class="table-card">
      <div class="table-toolbar">
        <span class="table-toolbar__title">字典列表</span>
        <div class="table-toolbar__actions">
          <n-button quaternary circle aria-label="刷新" @click="fetchData">
            <template #icon><AppIcon name="ReloadOutline" :size="17" /></template>
          </n-button>
          <n-button v-permission="'system:dict:add'" type="primary" @click="openCreate">
            <template #icon><AppIcon name="AddOutline" :size="16" /></template>
            新增字典
          </n-button>
        </div>
      </div>

      <n-data-table
        remote
        :bordered="false"
        :single-line="false"
        :loading="loading"
        :columns="columns"
        :data="list"
        :row-key="rowKey"
        :pagination="pagination"
        :scroll-x="940"
      />
    </div>

    <DictFormModal v-model:show="formVisible" :record="editingRecord" @success="fetchData" />
  </div>
</template>

<style scoped lang="scss">
.table-card :deep(.code-text) {
  padding: 2px 8px;
  font-size: 12px;
  color: var(--app-primary);
  background: color-mix(in srgb, var(--app-primary) 10%, transparent);
  border-radius: 6px;
}
</style>
