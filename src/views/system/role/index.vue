<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { NButton, NPopconfirm, NSwitch, NTag, useMessage, type DataTableColumns } from 'naive-ui'
import AppIcon from '@/components/AppIcon/index.vue'
import PageHeader from '@/components/PageHeader/index.vue'
import { deleteRole, getRolePage, updateRole } from '@/api/modules/role'
import { usePermission } from '@/composables/usePermission'
import { useTable } from '@/composables/useTable'
import type { CommonStatus, RoleQuery, SysRole } from '@/types'
import RoleFormModal from './components/RoleFormModal.vue'
import RolePermissionModal from './components/RolePermissionModal.vue'

defineOptions({ name: 'SystemRole' })

const message = useMessage()
const { hasPermission } = usePermission()

const { loading, list, query, pagination, fetchData, search, reset } = useTable<SysRole, RoleQuery>(
  getRolePage,
  { keyword: '', status: null },
)

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
]

const formVisible = ref(false)
const permissionVisible = ref(false)
const editingRecord = ref<SysRole | null>(null)

function openCreate(): void {
  editingRecord.value = null
  formVisible.value = true
}

function openEdit(row: SysRole): void {
  editingRecord.value = { ...row }
  formVisible.value = true
}

function openPermission(row: SysRole): void {
  editingRecord.value = { ...row }
  permissionVisible.value = true
}

async function handleStatusChange(row: SysRole, value: boolean): Promise<void> {
  const status: CommonStatus = value ? 1 : 0
  try {
    await updateRole(row.id, { status })
    row.status = status
    message.success(status === 1 ? '角色已启用' : '角色已禁用')
  } catch {
    // 失败时保持原状态
  }
}

async function handleDelete(row: SysRole): Promise<void> {
  try {
    await deleteRole(row.id)
    message.success('删除成功')
    await fetchData()
  } catch {
    // 错误提示由请求拦截器统一处理
  }
}

const columns = computed<DataTableColumns<SysRole>>(() => [
  {
    title: '角色名称',
    key: 'name',
    minWidth: 140,
    render: (row) =>
      h('span', { class: 'role-name' }, [
        row.name,
        row.id === 1 ? h(NTag, { size: 'tiny', type: 'warning', bordered: false, style: { marginLeft: '8px' } }, { default: () => '内置' }) : null,
      ]),
  },
  {
    title: '角色编码',
    key: 'code',
    width: 140,
    render: (row) => h('code', { class: 'code-text' }, row.code),
  },
  { title: '描述', key: 'description', minWidth: 220, ellipsis: { tooltip: true } },
  { title: '排序', key: 'sort', width: 80 },
  {
    title: '状态',
    key: 'status',
    width: 90,
    render: (row) =>
      h(NSwitch, {
        value: row.status === 1,
        size: 'small',
        disabled: row.id === 1,
        'onUpdate:value': (value: boolean) => {
          void handleStatusChange(row, value)
        },
      }),
  },
  { title: '创建时间', key: 'createTime', width: 168 },
  {
    title: '操作',
    key: 'actions',
    width: 220,
    fixed: 'right',
    render: (row) => {
      const actions = []
      if (hasPermission('system:role:edit')) {
        actions.push(
          h(
            NButton,
            { size: 'small', quaternary: true, type: 'primary', onClick: () => openEdit(row) },
            { default: () => '编辑' },
          ),
        )
      }
      if (hasPermission('system:role:assign') && row.id !== 1) {
        actions.push(
          h(
            NButton,
            { size: 'small', quaternary: true, type: 'info', onClick: () => openPermission(row) },
            { default: () => '分配权限' },
          ),
        )
      }
      if (hasPermission('system:role:delete') && row.id !== 1) {
        actions.push(
          h(
            NPopconfirm,
            { onPositiveClick: () => { void handleDelete(row) } },
            {
              trigger: () =>
                h(NButton, { size: 'small', quaternary: true, type: 'error' }, { default: () => '删除' }),
              default: () => '确定删除角色「' + row.name + '」吗？',
            },
          ),
        )
      }
      return h('div', { class: 'table-actions' }, actions)
    },
  },
])

function rowKey(row: SysRole): number {
  return row.id
}
</script>

<template>
  <div class="page">
    <PageHeader title="角色管理" description="配置系统角色及其菜单与按钮权限" />

    <div class="filter-card">
      <n-form class="filter-form" inline label-placement="left" :show-feedback="false">
        <n-form-item label="关键词">
          <n-input
            v-model:value="query.keyword"
            placeholder="角色名称 / 编码 / 描述"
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
        <span class="table-toolbar__title">角色列表</span>
        <div class="table-toolbar__actions">
          <n-button quaternary circle aria-label="刷新" @click="fetchData">
            <template #icon><AppIcon name="ReloadOutline" :size="17" /></template>
          </n-button>
          <n-button v-permission="'system:role:add'" type="primary" @click="openCreate">
            <template #icon><AppIcon name="AddOutline" :size="16" /></template>
            新增角色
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
        :scroll-x="1080"
      />
    </div>

    <RoleFormModal v-model:show="formVisible" :record="editingRecord" @success="fetchData" />
    <RolePermissionModal v-model:show="permissionVisible" :record="editingRecord" @success="fetchData" />
  </div>
</template>

<style scoped lang="scss">
.table-card :deep(.role-name) {
  display: inline-flex;
  align-items: center;
  font-weight: 500;
  color: var(--app-text);
}

.table-card :deep(.code-text) {
  padding: 2px 8px;
  font-size: 12px;
  color: var(--app-primary);
  background: color-mix(in srgb, var(--app-primary) 10%, transparent);
  border-radius: 6px;
}
</style>
