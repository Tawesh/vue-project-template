<script setup lang="ts">
import { computed, h, onMounted, ref } from 'vue'
import { NButton, NPopconfirm, NSwitch, NTag, useMessage, type DataTableColumns } from 'naive-ui'
import AppIcon from '@/components/AppIcon/index.vue'
import PageHeader from '@/components/PageHeader/index.vue'
import { deleteMenu, getMenuTree, updateMenu } from '@/api/modules/menu'
import { usePermission } from '@/composables/usePermission'
import type { CommonStatus, SysMenu } from '@/types'
import { treeToList } from '@/utils/tree'
import MenuFormModal from './components/MenuFormModal.vue'

defineOptions({ name: 'SystemMenu' })

const message = useMessage()
const { hasPermission } = usePermission()

const loading = ref(false)
const menuTree = ref<SysMenu[]>([])
const expandedKeys = ref<number[]>([])

const formVisible = ref(false)
const editingRecord = ref<SysMenu | null>(null)
const presetParentId = ref(0)

const typeMeta: Record<string, { label: string; type: 'default' | 'info' | 'warning' }> = {
  directory: { label: '目录', type: 'default' },
  menu: { label: '菜单', type: 'info' },
  button: { label: '按钮', type: 'warning' },
}

async function loadData(): Promise<void> {
  loading.value = true
  try {
    const tree = await getMenuTree()
    menuTree.value = tree
    expandedKeys.value = treeToList(tree).map((item) => item.id)
  } catch {
    // 错误提示由请求拦截器统一处理
  } finally {
    loading.value = false
  }
}

onMounted(loadData)

function openCreate(): void {
  editingRecord.value = null
  presetParentId.value = 0
  formVisible.value = true
}

function openCreateChild(row: SysMenu): void {
  editingRecord.value = null
  presetParentId.value = row.id
  formVisible.value = true
}

function openEdit(row: SysMenu): void {
  editingRecord.value = { ...row, children: undefined }
  presetParentId.value = row.parentId
  formVisible.value = true
}

async function handleStatusChange(row: SysMenu, value: boolean): Promise<void> {
  const status: CommonStatus = value ? 1 : 0
  try {
    await updateMenu(row.id, { status })
    row.status = status
    message.success(status === 1 ? '菜单已启用' : '菜单已停用')
  } catch {
    // 失败时保持原状态
  }
}

async function handleDelete(row: SysMenu): Promise<void> {
  try {
    await deleteMenu(row.id)
    message.success('删除成功')
    await loadData()
  } catch {
    // 错误提示由请求拦截器统一处理
  }
}

const columns = computed<DataTableColumns<SysMenu>>(() => [
  {
    title: '菜单名称',
    key: 'name',
    minWidth: 200,
    render: (row) =>
      h('span', { class: 'menu-name' }, [
        h(AppIcon, { name: row.icon || (row.type === 'button' ? 'KeyOutline' : 'DocumentTextOutline'), size: 16 }),
        h('span', row.name),
      ]),
  },
  {
    title: '类型',
    key: 'type',
    width: 84,
    render: (row) => {
      const meta = typeMeta[row.type] ?? { label: row.type, type: 'default' as const }
      return h(NTag, { size: 'small', type: meta.type, bordered: false }, { default: () => meta.label })
    },
  },
  {
    title: '路由路径',
    key: 'path',
    width: 170,
    render: (row) => (row.path ? h('code', { class: 'code-text' }, row.path) : h('span', { class: 'text-muted' }, '-')),
  },
  {
    title: '权限标识',
    key: 'permission',
    width: 200,
    render: (row) =>
      row.permission ? h('code', { class: 'code-text' }, row.permission) : h('span', { class: 'text-muted' }, '-'),
  },
  { title: '排序', key: 'sort', width: 72 },
  {
    title: '可见',
    key: 'visible',
    width: 80,
    render: (row) =>
      row.type === 'button'
        ? h('span', { class: 'text-muted' }, '-')
        : h(NTag, { size: 'small', type: row.visible ? 'success' : 'default', bordered: false }, { default: () => (row.visible ? '显示' : '隐藏') }),
  },
  {
    title: '状态',
    key: 'status',
    width: 86,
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
  {
    title: '操作',
    key: 'actions',
    width: 200,
    fixed: 'right',
    render: (row) => {
      const actions = []
      if (row.type !== 'button' && hasPermission('system:menu:add')) {
        actions.push(
          h(
            NButton,
            { size: 'small', quaternary: true, type: 'primary', onClick: () => openCreateChild(row) },
            { default: () => '新增子级' },
          ),
        )
      }
      if (hasPermission('system:menu:edit')) {
        actions.push(
          h(
            NButton,
            { size: 'small', quaternary: true, type: 'primary', onClick: () => openEdit(row) },
            { default: () => '编辑' },
          ),
        )
      }
      if (hasPermission('system:menu:delete') && row.id !== 1) {
        actions.push(
          h(
            NPopconfirm,
            { onPositiveClick: () => { void handleDelete(row) } },
            {
              trigger: () =>
                h(NButton, { size: 'small', quaternary: true, type: 'error' }, { default: () => '删除' }),
              default: () => '确定删除「' + row.name + '」吗？',
            },
          ),
        )
      }
      return h('div', { class: 'table-actions' }, actions)
    },
  },
])

function rowKey(row: SysMenu): number {
  return row.id
}
</script>

<template>
  <div class="page">
    <PageHeader title="菜单管理" description="维护菜单目录、页面路由与按钮权限标识（菜单树）" />

    <div class="table-card">
      <div class="table-toolbar">
        <span class="table-toolbar__title">菜单列表</span>
        <div class="table-toolbar__actions">
          <n-button quaternary circle aria-label="刷新" @click="loadData">
            <template #icon><AppIcon name="ReloadOutline" :size="17" /></template>
          </n-button>
          <n-button v-permission="'system:menu:add'" type="primary" @click="openCreate">
            <template #icon><AppIcon name="AddOutline" :size="16" /></template>
            新增菜单
          </n-button>
        </div>
      </div>

      <n-data-table
        :bordered="false"
        :single-line="false"
        :loading="loading"
        :columns="columns"
        :data="menuTree"
        :row-key="rowKey"
        :expanded-row-keys="expandedKeys"
        :pagination="false"
        :scroll-x="1150"
        @update:expanded-row-keys="(keys: Array<string | number>) => (expandedKeys = keys.map(Number))"
      />
    </div>

    <MenuFormModal
      v-model:show="formVisible"
      :record="editingRecord"
      :preset-parent-id="presetParentId"
      :menus="menuTree"
      @success="loadData"
    />
  </div>
</template>

<style scoped lang="scss">
.table-card :deep(.menu-name) {
  display: inline-flex;
  align-items: center;
  gap: 8px;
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

.table-card :deep(.text-muted) {
  color: var(--app-text-secondary);
}
</style>
