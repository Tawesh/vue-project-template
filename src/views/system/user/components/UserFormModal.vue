<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useMessage, type FormInst, type FormItemRule, type FormRules } from 'naive-ui'
import { getAllRoles } from '@/api/modules/role'
import { createUser, updateUser } from '@/api/modules/user'
import { REGEX } from '@/constants'
import type { CommonStatus, SysRole, SysUser, UserPayload } from '@/types'

const props = defineProps<{
  /** 编辑时的用户数据，null 表示新增 */
  record: SysUser | null
}>()

const show = defineModel<boolean>('show', { default: false })
const emit = defineEmits<{ success: [] }>()

const message = useMessage()
const formRef = ref<FormInst | null>(null)
const submitting = ref(false)
const roles = ref<SysRole[]>([])

const isEdit = computed(() => Boolean(props.record?.id))
const roleSelectOptions = computed(() => roles.value.map((role) => ({ label: role.name, value: role.id })))

interface FormState {
  username: string
  nickname: string
  email: string
  phone: string
  roleIds: number[]
  status: CommonStatus
  remark: string
  password: string
}

function createDefaultForm(): FormState {
  return {
    username: '',
    nickname: '',
    email: '',
    phone: '',
    roleIds: [],
    status: 1,
    remark: '',
    password: '',
  }
}

const form = reactive<FormState>(createDefaultForm())

const validatePassword: FormItemRule['validator'] = (_rule, value) => {
  if (!value) return true
  return /^.{6,20}$/.test(String(value))
}

const rules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: ['input', 'blur'] },
    { pattern: REGEX.username, message: '字母开头，3-20 位字母、数字或下划线', trigger: ['input', 'blur'] },
  ],
  nickname: [{ required: true, message: '请输入昵称', trigger: ['input', 'blur'] }],
  email: [{ pattern: REGEX.email, message: '邮箱格式不正确', trigger: ['input', 'blur'] }],
  phone: [{ pattern: REGEX.phone, message: '手机号格式不正确', trigger: ['input', 'blur'] }],
  roleIds: [{ required: true, type: 'array', message: '请至少选择一个角色', trigger: ['change', 'blur'] }],
  password: [{ validator: validatePassword, message: '密码长度为 6-20 位', trigger: ['input', 'blur'] }],
}

watch(show, async (visible) => {
  if (!visible) return

  if (roles.value.length === 0) {
    try {
      roles.value = await getAllRoles()
    } catch {
      // 错误提示由请求拦截器统一处理
    }
  }

  Object.assign(form, createDefaultForm())
  if (props.record) {
    form.username = props.record.username
    form.nickname = props.record.nickname
    form.email = props.record.email
    form.phone = props.record.phone
    form.roleIds = [...props.record.roleIds]
    form.status = props.record.status
    form.remark = props.record.remark ?? ''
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
    const payload: UserPayload = {
      username: form.username.trim(),
      nickname: form.nickname.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      roleIds: [...form.roleIds],
      status: form.status,
      remark: form.remark.trim(),
    }

    if (isEdit.value && props.record) {
      await updateUser(props.record.id, payload)
      message.success('用户信息已保存')
    } else {
      await createUser({ ...payload, password: form.password || undefined })
      message.success('用户新增成功')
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
    :title="isEdit ? '编辑用户' : '新增用户'"
    :style="{ width: '580px', maxWidth: 'calc(100vw - 32px)' }"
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
      <n-form-item label="用户名" path="username">
        <n-input
          v-model:value="form.username"
          :disabled="isEdit && record?.id === 1"
          placeholder="字母开头，3-20 位字母、数字或下划线"
        />
      </n-form-item>
      <n-form-item label="昵称" path="nickname">
        <n-input v-model:value="form.nickname" placeholder="请输入昵称" />
      </n-form-item>
      <n-form-item label="邮箱" path="email">
        <n-input v-model:value="form.email" placeholder="请输入邮箱" />
      </n-form-item>
      <n-form-item label="手机号" path="phone">
        <n-input v-model:value="form.phone" placeholder="请输入手机号" />
      </n-form-item>
      <n-form-item label="角色" path="roleIds">
        <n-select v-model:value="form.roleIds" multiple :options="roleSelectOptions" placeholder="请选择角色" />
      </n-form-item>
      <n-form-item label="状态" path="status">
        <n-switch
          :value="form.status === 1"
          :disabled="isEdit && record?.id === 1"
          @update:value="(value: boolean) => (form.status = value ? 1 : 0)"
        />
      </n-form-item>
      <n-form-item v-if="!isEdit" label="初始密码" path="password">
        <n-input v-model:value="form.password" type="password" show-password-on="click" placeholder="留空则默认 123456" />
      </n-form-item>
      <n-form-item label="备注" path="remark">
        <n-input
          v-model:value="form.remark"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 4 }"
          placeholder="选填"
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
