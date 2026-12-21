<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useMessage, type FormInst, type FormRules } from 'naive-ui'
import { createRole, updateRole } from '@/api/modules/role'
import type { CommonStatus, RolePayload, SysRole } from '@/types'

const props = defineProps<{
  record: SysRole | null
}>()

const show = defineModel<boolean>('show', { default: false })
const emit = defineEmits<{ success: [] }>()

const message = useMessage()
const formRef = ref<FormInst | null>(null)
const submitting = ref(false)

const isEdit = computed(() => Boolean(props.record?.id))
const isBuiltin = computed(() => props.record?.id === 1)

interface FormState {
  name: string
  code: string
  description: string
  sort: number
  status: CommonStatus
}

function createDefaultForm(): FormState {
  return { name: '', code: '', description: '', sort: 0, status: 1 }
}

const form = reactive<FormState>(createDefaultForm())

const rules: FormRules = {
  name: [{ required: true, message: '请输入角色名称', trigger: ['input', 'blur'] }],
  code: [
    { required: true, message: '请输入角色编码', trigger: ['input', 'blur'] },
    {
      pattern: /^[a-zA-Z][a-zA-Z0-9_]{1,29}$/,
      message: '字母开头，2-30 位字母、数字或下划线',
      trigger: ['input', 'blur'],
    },
  ],
}

watch(show, (visible) => {
  if (!visible) return
  Object.assign(form, createDefaultForm())
  if (props.record) {
    form.name = props.record.name
    form.code = props.record.code
    form.description = props.record.description
    form.sort = props.record.sort
    form.status = props.record.status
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
    const payload: RolePayload = {
      name: form.name.trim(),
      code: form.code.trim(),
      description: form.description.trim(),
      sort: form.sort ?? 0,
      status: form.status,
    }
    if (isEdit.value && props.record) {
      await updateRole(props.record.id, payload)
      message.success('角色信息已保存')
    } else {
      await createRole(payload)
      message.success('角色新增成功')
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
    :title="isEdit ? '编辑角色' : '新增角色'"
    :style="{ width: '520px', maxWidth: 'calc(100vw - 32px)' }"
    :mask-closable="false"
  >
    <n-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-placement="left"
      label-width="84"
      require-mark-placement="right-hanging"
    >
      <n-form-item label="角色名称" path="name">
        <n-input v-model:value="form.name" placeholder="请输入角色名称" />
      </n-form-item>
      <n-form-item label="角色编码" path="code">
        <n-input v-model:value="form.code" :disabled="isBuiltin" placeholder="如 operator" />
      </n-form-item>
      <n-form-item label="描述" path="description">
        <n-input
          v-model:value="form.description"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 4 }"
          placeholder="选填，描述角色职责"
        />
      </n-form-item>
      <n-form-item label="排序" path="sort">
        <n-input-number v-model:value="form.sort" :min="0" :max="999" style="width: 100%" />
      </n-form-item>
      <n-form-item label="状态" path="status">
        <n-switch
          :value="form.status === 1"
          :disabled="isBuiltin"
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
