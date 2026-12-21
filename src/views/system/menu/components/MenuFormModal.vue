<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useMessage, type FormInst, type FormRules, type TreeSelectOption } from 'naive-ui'
import AppIcon from '@/components/AppIcon/index.vue'
import { iconNames } from '@/components/AppIcon/icons'
import { createMenu, updateMenu } from '@/api/modules/menu'
import type { CommonStatus, MenuPayload, MenuType, SysMenu } from '@/types'
import { findTreeNode } from '@/utils/tree'

const props = withDefaults(
  defineProps<{
    record: SysMenu | null
    /** 新增子菜单时的父级 id（0 表示顶级） */
    presetParentId?: number
    /** 完整菜单树，用于选择上级菜单 */
    menus: SysMenu[]
  }>(),
  { presetParentId: 0 },
)

const show = defineModel<boolean>('show', { default: false })
const emit = defineEmits<{ success: [] }>()

const message = useMessage()
const formRef = ref<FormInst | null>(null)
const submitting = ref(false)

const isEdit = computed(() => Boolean(props.record?.id))

const iconOptions = iconNames.map((name) => ({ label: name, value: name }))
const typeOptions: Array<{ label: string; value: MenuType }> = [
  { label: '目录', value: 'directory' },
  { label: '菜单', value: 'menu' },
  { label: '按钮', value: 'button' },
]

interface FormState {
  type: MenuType
  parentId: number
  name: string
  icon: string
  path: string
  component: string
  permission: string
  sort: number
  visible: boolean
  status: CommonStatus
}

function createDefaultForm(): FormState {
  return {
    type: 'menu',
    parentId: 0,
    name: '',
    icon: '',
    path: '',
    component: '',
    permission: '',
    sort: 0,
    visible: true,
    status: 1,
  }
}

const form = reactive<FormState>(createDefaultForm())

function buildParentOptions(nodes: SysMenu[], excludeId?: number): TreeSelectOption[] {
  const result: TreeSelectOption[] = []
  nodes.forEach((node) => {
    if (node.id === excludeId || node.type === 'button') return
    const children = node.children ? buildParentOptions(node.children, excludeId) : []
    result.push({ key: node.id, label: node.name, children: children.length > 0 ? children : undefined })
  })
  return result
}

const parentOptions = computed<TreeSelectOption[]>(() => [
  {
    key: 0,
    label: '顶级菜单',
    children: buildParentOptions(props.menus, props.record?.id),
  },
])

const rules = computed<FormRules>(() => {
  const result: FormRules = {
    name: [{ required: true, message: '请输入菜单名称', trigger: ['input', 'blur'] }],
    sort: [{ required: true, type: 'number', message: '请输入排序值', trigger: ['change', 'blur'] }],
  }
  if (form.type !== 'button') {
    result.path = [
      { required: true, message: '请输入路由路径', trigger: ['input', 'blur'] },
      {
        pattern: /^\/[a-zA-Z0-9_/-]*$/,
        message: '路由路径需以 / 开头，仅支持字母、数字、-、_、/',
        trigger: ['input', 'blur'],
      },
    ]
    result.icon = [{ required: true, message: '请选择菜单图标', trigger: ['change', 'blur'] }]
  }
  if (form.type === 'menu') {
    result.component = [{ required: true, message: '请输入组件路径', trigger: ['input', 'blur'] }]
  }
  if (form.type === 'button') {
    result.permission = [{ required: true, message: '请输入权限标识', trigger: ['input', 'blur'] }]
  }
  return result
})

watch(show, (visible) => {
  if (!visible) return
  Object.assign(form, createDefaultForm())

  if (props.record) {
    form.type = props.record.type
    form.parentId = props.record.parentId
    form.name = props.record.name
    form.icon = props.record.icon ?? ''
    form.path = props.record.path ?? ''
    form.component = props.record.component ?? ''
    form.permission = props.record.permission ?? ''
    form.sort = props.record.sort
    form.visible = props.record.visible
    form.status = props.record.status
  } else {
    form.parentId = props.presetParentId || 0
    if (form.parentId !== 0) {
      const parent = findTreeNode(props.menus, (node) => node.id === form.parentId)
      // 在菜单节点下新增时默认是按钮，在目录下新增时默认是菜单
      form.type = parent?.type === 'menu' ? 'button' : 'menu'
    } else {
      form.type = 'directory'
    }
  }
  formRef.value?.restoreValidation()
})

async function handleSubmit(): Promise<void> {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }

  submitting.value = true
  try {
    const payload: MenuPayload = {
      parentId: form.parentId,
      name: form.name.trim(),
      type: form.type,
      sort: form.sort ?? 0,
      visible: form.visible,
      status: form.status,
      path: form.type === 'button' ? '' : form.path.trim(),
      component: form.type === 'menu' ? form.component.trim() : '',
      icon: form.type === 'button' ? '' : form.icon,
      permission: form.type === 'directory' ? '' : form.permission.trim(),
    }
    if (isEdit.value && props.record) {
      await updateMenu(props.record.id, payload)
      message.success('菜单已保存')
    } else {
      await createMenu(payload)
      message.success('菜单新增成功')
    }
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
    :title="isEdit ? '编辑菜单' : '新增菜单'"
    :style="{ width: '600px', maxWidth: 'calc(100vw - 32px)' }"
    :mask-closable="false"
  >
    <n-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-placement="left"
      label-width="88"
      require-mark-placement="right-hanging"
    >
      <n-form-item label="菜单类型" path="type">
        <n-radio-group v-model:value="form.type">
          <n-radio-button v-for="item in typeOptions" :key="item.value" :value="item.value">
            {{ item.label }}
          </n-radio-button>
        </n-radio-group>
      </n-form-item>

      <n-form-item label="上级菜单" path="parentId">
        <n-tree-select
          v-model:value="form.parentId"
          :options="parentOptions"
          key-field="key"
          label-field="label"
          children-field="children"
          default-expand-all
        />
      </n-form-item>

      <n-form-item label="菜单名称" path="name">
        <n-input v-model:value="form.name" placeholder="请输入菜单名称" />
      </n-form-item>

      <n-form-item v-if="form.type !== 'button'" label="菜单图标" path="icon">
        <div class="icon-field">
          <n-select
            v-model:value="form.icon"
            :options="iconOptions"
            filterable
            clearable
            placeholder="请选择图标"
            class="icon-field__select"
          />
          <span class="icon-field__preview">
            <AppIcon :name="form.icon" :size="20" />
          </span>
        </div>
      </n-form-item>

      <n-form-item v-if="form.type !== 'button'" label="路由路径" path="path">
        <n-input v-model:value="form.path" placeholder="如 /system/user" />
      </n-form-item>

      <n-form-item v-if="form.type === 'menu'" label="组件路径" path="component">
        <n-input v-model:value="form.component" placeholder="如 system/user/index（对应 src/views 下页面）" />
      </n-form-item>

      <n-form-item v-if="form.type !== 'directory'" label="权限标识" path="permission">
        <n-input v-model:value="form.permission" placeholder="如 system:user:add" />
      </n-form-item>

      <n-form-item label="排序" path="sort">
        <n-input-number v-model:value="form.sort" :min="0" :max="999" style="width: 100%" />
      </n-form-item>

      <n-form-item v-if="form.type !== 'button'" label="是否显示" path="visible">
        <n-switch v-model:value="form.visible" />
      </n-form-item>

      <n-form-item label="状态" path="status">
        <n-switch
          :value="form.status === 1"
          @update:value="(value: boolean) => (form.status = value ? 1 : 0)"
        />
      </n-form-item>
    </n-form>

    <template #footer>
      <n-space justify="end">
        <n-button @click="show = false">取消</n-button>
        <n-button type="primary" :loading="submitting" @click="handleSubmit">保存</n-button>
      </n-space>
    </template>
  </n-modal>
</template>

<style scoped lang="scss">
.icon-field {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;

  &__select {
    flex: 1;
  }

  &__preview {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    flex-shrink: 0;
    color: var(--app-primary);
    background: var(--app-tag-bg);
    border: 1px solid var(--app-border);
    border-radius: 8px;
  }
}
</style>
