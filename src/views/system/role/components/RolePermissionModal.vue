<script setup lang="ts">
import { computed, h, ref, watch } from 'vue'
import { useMessage, type TreeOption } from 'naive-ui'
import AppIcon from '@/components/AppIcon/index.vue'
import { getMenuTree } from '@/api/modules/menu'
import { updateRolePermissions } from '@/api/modules/role'
import type { SysMenu, SysRole } from '@/types'

const props = defineProps<{
  record: SysRole | null
}>()

const show = defineModel<boolean>('show', { default: false })
const emit = defineEmits<{ success: [] }>()

const message = useMessage()
const loading = ref(false)
const submitting = ref(false)
const menuTree = ref<SysMenu[]>([])
const checkedKeys = ref<number[]>([])
const halfCheckedKeys = ref<number[]>([])

const roleName = computed(() => props.record?.name ?? '')

function toTreeOptions(nodes: SysMenu[]): TreeOption[] {
  return nodes.map((node) => ({
    key: node.id,
    label:
      node.type === 'button' && node.permission
        ? node.name + '（' + node.permission + '）'
        : node.name,
    children: node.children?.length ? toTreeOptions(node.children) : undefined,
  }))
}

const treeData = computed<TreeOption[]>(() => toTreeOptions(menuTree.value))

function collectLeafIds(nodes: SysMenu[], result: number[] = []): number[] {
  nodes.forEach((node) => {
    if (node.children?.length) collectLeafIds(node.children, result)
    else result.push(node.id)
  })
  return result
}

function renderPrefix({ option }: { option: TreeOption }) {
  const key = option.key as number
  const flat = flattenMenus(menuTree.value)
  const menu = flat.find((item) => item.id === key)
  const typeMap: Record<string, { label: string; color: string }> = {
    directory: { label: '目录', color: 'default' },
    menu: { label: '菜单', color: 'info' },
    button: { label: '按钮', color: 'warning' },
  }
  const meta = menu ? typeMap[menu.type] : undefined
  if (!meta) return null
  return h(
    'span',
    { class: 'perm-node-icon', style: { color: menu?.type === 'button' ? '#d97706' : '#2563eb' } },
    [h(AppIcon, { name: menu?.type === 'button' ? 'KeyOutline' : menu?.type === 'directory' ? 'FolderOutline' : 'DocumentTextOutline', size: 15 })],
  )
}

function flattenMenus(nodes: SysMenu[], result: SysMenu[] = []): SysMenu[] {
  nodes.forEach((node) => {
    result.push(node)
    if (node.children?.length) flattenMenus(node.children, result)
  })
  return result
}

async function loadData(): Promise<void> {
  loading.value = true
  try {
    const tree = await getMenuTree()
    menuTree.value = tree
    const leafIds = collectLeafIds(tree)
    const owned = new Set(props.record?.menuIds ?? [])
    // 只回填叶子节点，父级选中/半选状态由树组件自动推导
    checkedKeys.value = leafIds.filter((id) => owned.has(id))
    halfCheckedKeys.value = []
  } catch {
    // 错误提示由请求拦截器统一处理
  } finally {
    loading.value = false
  }
}

watch(show, (visible) => {
  if (visible) void loadData()
})

function handleCheckedChange(keys: Array<string | number>): void {
  checkedKeys.value = keys.map(Number)
}

function handleIndeterminateChange(keys: Array<string | number>): void {
  halfCheckedKeys.value = keys.map(Number)
}

async function handleSave(): Promise<void> {
  if (!props.record) return
  submitting.value = true
  try {
    // 已选节点 + 半选父节点（目录/菜单）一并保存，角菜单台账保持一致
    const menuIds = Array.from(new Set([...checkedKeys.value, ...halfCheckedKeys.value]))
    await updateRolePermissions(props.record.id, menuIds)
    message.success('权限分配成功')
    show.value = false
    emit('success')
  } catch {
    // 错误提示由请求拦截器统一处理
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <n-modal
    v-model:show="show"
    preset="card"
    :title="'分配权限 - ' + roleName"
    :style="{ width: '560px', maxWidth: 'calc(100vw - 32px)' }"
    :mask-closable="false"
  >
    <div class="perm-tip">
      <AppIcon name="InformationCircleOutline" :size="15" />
      勾选菜单与按钮权限，菜单的访问权限将同步影响侧边栏展示。
    </div>

    <n-spin :show="loading">
      <div class="perm-tree">
        <n-tree
          checkable
          cascade
          block-line
          default-expand-all
          :selectable="false"
          :data="treeData"
          :checked-keys="checkedKeys"
          :render-prefix="renderPrefix"
          @update:checked-keys="handleCheckedChange"
          @update:indeterminate-keys="handleIndeterminateChange"
        />
      </div>
    </n-spin>

    <template #footer>
      <n-space justify="end">
        <n-button @click="show = false">取消</n-button>
        <n-button type="primary" :loading="submitting" @click="handleSave">保存</n-button>
      </n-space>
    </template>
  </n-modal>
</template>

<style scoped lang="scss">
.perm-tip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  margin-bottom: 12px;
  font-size: 12px;
  color: var(--app-text-secondary);
  background: var(--app-tag-bg);
  border-radius: 8px;
}

.perm-tree {
  max-height: 420px;
  padding: 4px 2px;
  overflow-y: auto;
}
</style>
