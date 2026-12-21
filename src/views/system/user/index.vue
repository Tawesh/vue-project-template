<script setup lang="ts">
import { computed, h, ref } from 'vue'
import {
  NButton,
  NPopconfirm,
  NSpace,
  NSwitch,
  NTag,
  useMessage,
  type DataTableColumns,
} from 'naive-ui'
import AppIcon from '@/components/AppIcon/index.vue'
import PageHeader from '@/components/PageHeader/index.vue'
import { getAllRoles } from '@/api/modules/role'
import { deleteUser, getUserPage, resetUserPassword, updateUserStatus } from '@/api/modules/user'
import { usePermission } from '@/composables/usePermission'
import { useTable } from '@/composables/useTable'
import { useUserStore } from '@/stores'
import type { CommonStatus, SysRole, SysUser, UserQuery } from '@/types'
import UserFormModal from './components/UserFormModal.vue'

defineOptions({ name: 'SystemUser' })

const message = useMessage()
const userStore = useUserStore()
const { hasPermission } = usePermission()

const { loading, list, query, pagination, fetchData, search, reset } = useTable<SysUser, UserQuery>(
  getUserPage,
  { keyword: '', status: null, roleId: null },
)

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
]

const roles = ref<SysRole[]>([])
const roleSelectOptions = computed(() => roles.value.map((role) => ({ label: role.name, value: role.id })))

async function loadRoles(): Promise<void> {
  try {
    roles.value = await getAllRoles()
  } catch {
    // 错误提示由请求拦截器统一处理
  }
}
void loadRoles()

const modalVisible = ref(false)
const editingRecord = ref<SysUser | null>(null)

function openCreate(): void {
  editingRecord.value = null
  modalVisible.value = true
}

function openEdit(row: SysUser): void {
  editingRecord.value = { ...row }
  modalVisible.value = true
}

async function handleStatusChange(row: SysUser, value: boolean): Promise<void> {
  const status: CommonStatus = value ? 1 : 0
  try {
    await updateUserStatus(row.id, status)
    row.status = status
    message.success(status === 1 ? '用户已启用' : '用户已禁用')
  } catch {
    // 失败时保持原状态
  }
}

async function handleDelete(row: SysUser): Promise<void> {
  try {
    await deleteUser(row.id)
    message.success('删除成功')
    await fetchData()
  } catch {
    // 错误提示由请求拦截器统一处理
  }
}

async function handleResetPassword(row: SysUser): Promise<void> {
  try {
    const result = await resetUserPassword(row.id)
    message.success('密码已重置为 ' + result.password)
  } catch {
    // 错误提示由请求拦截器统一处理
  }
}

const avatarPalette = ['#2563eb', '#0ea5e9', '#8b5cf6', '#f59e0b', '#10b981', '#ec4899']

function avatarColor(id: number): string {
  return avatarPalette[id % avatarPalette.length] as string
}

const columns = computed<DataTableColumns<SysUser>>(() => [
  {
    title: '用户',
    key: 'nickname',
    minWidth: 200,
    render: (row) =>
      h('div', { class: 'user-cell' }, [
        h(
          'span',
          { class: 'user-cell__avatar', style: { background: avatarColor(row.id) } },
          row.nickname.slice(0, 1),
        ),
        h('div', { class: 'user-cell__meta' }, [
          h('span', { class: 'user-cell__name' }, row.nickname),
          h('span', { class: 'user-cell__account' }, '@' + row.username),
        ]),
      ]),
  },
  { title: '手机号', key: 'phone', width: 130 },
  { title: '邮箱', key: 'email', minWidth: 190, ellipsis: { tooltip: true } },
  {
    title: '角色',
    key: 'roleNames',
    width: 170,
    render: (row) =>
      h(
        'div',
        { class: 'role-tags' },
        (row.roleNames ?? []).map((name) =>
          h(NTag, { size: 'small', type: 'info', bordered: false, round: true }, { default: () => name }),
        ),
      ),
  },
  {
    title: '状态',
    key: 'status',
    width: 90,
    render: (row) =>
      h(NSwitch, {
        value: row.status === 1,
        size: 'small',
        disabled: row.id === 1 || row.id === userStore.userInfo?.id,
        'onUpdate:value': (value: boolean) => {
          void handleStatusChange(row, value)
        },
      }),
  },
  { title: '创建时间', key: 'createTime', width: 168 },
  {
    title: '操作',
    key: 'actions',
    width: 230,
    fixed: 'right',
    render: (row) => {
      const actions = []
      if (hasPermission('system:user:edit')) {
        actions.push(
          h(
            NButton,
            { size: 'small', quaternary: true, type: 'primary', onClick: () => openEdit(row) },
            { default: () => '编辑' },
          ),
        )
      }
      if (hasPermission('system:user:resetPwd')) {
        actions.push(
          h(
            NPopconfirm,
            {
              onPositiveClick: () => {
                void handleResetPassword(row)
              },
            },
            {
              trigger: () =>
                h(NButton, { size: 'small', quaternary: true, type: 'warning' }, { default: () => '重置密码' }),
              default: () => '确定将该用户密码重置为 123456 吗？',
            },
          ),
        )
      }
      if (hasPermission('system:user:delete') && row.id !== 1) {
        actions.push(
          h(
            NPopconfirm,
            {
              onPositiveClick: () => {
                void handleDelete(row)
              },
            },
            {
              trigger: () =>
                h(NButton, { size: 'small', quaternary: true, type: 'error' }, { default: () => '删除' }),
              default: () => '确定删除用户「' + row.nickname + '」吗？删除后不可恢复。',
            },
          ),
        )
      }
      return h('div', { class: 'table-actions' }, actions)
    },
  },
])

function rowKey(row: SysUser): number {
  return row.id
}
</script>

<template>
  <div class="page">
    <PageHeader title="用户管理" description="维护系统用户账号、所属角色与启用状态" />

    <div class="filter-card">
      <n-form class="filter-form" inline label-placement="left" :show-feedback="false">
        <n-form-item label="关键词">
          <n-input
            v-model:value="query.keyword"
            placeholder="用户名 / 昵称 / 手机号"
            clearable
            style="width: 220px"
            @keyup.enter="search"
          />
        </n-form-item>
        <n-form-item label="状态">
          <n-select v-model:value="query.status" :options="statusOptions" placeholder="全部" clearable style="width: 120px" />
        </n-form-item>
        <n-form-item label="角色">
          <n-select v-model:value="query.roleId" :options="roleSelectOptions" placeholder="全部" clearable style="width: 150px" />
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
        <span class="table-toolbar__title">用户列表</span>
        <div class="table-toolbar__actions">
          <n-button quaternary circle aria-label="刷新" @click="fetchData">
            <template #icon><AppIcon name="ReloadOutline" :size="17" /></template>
          </n-button>
          <n-button v-permission="'system:user:add'" type="primary" @click="openCreate">
            <template #icon><AppIcon name="AddOutline" :size="16" /></template>
            新增用户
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
        :scroll-x="1120"
      />
    </div>

    <UserFormModal v-model:show="modalVisible" :record="editingRecord" @success="fetchData" />
  </div>
</template>

<style scoped lang="scss">
.table-card :deep(.user-cell) {
  display: flex;
  align-items: center;
  gap: 10px;
}

.table-card :deep(.user-cell__avatar) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  border-radius: 50%;
}

.table-card :deep(.user-cell__meta) {
  display: flex;
  flex-direction: column;
  line-height: 1.35;
  min-width: 0;
}

.table-card :deep(.user-cell__name) {
  font-weight: 500;
  color: var(--app-text);
}

.table-card :deep(.user-cell__account) {
  font-size: 12px;
  color: var(--app-text-secondary);
}

.table-card :deep(.role-tags) {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
</style>
