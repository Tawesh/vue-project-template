<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useMessage, type FormInst, type FormRules } from 'naive-ui'
import { createDict, updateDict } from '@/api/modules/dict'
import { REGEX } from '@/constants'
import type { CommonStatus, DictPayload, SysDict } from '@/types'

const props = defineProps<{
  record: SysDict | null
}>()

const show = defineModel<boolean>('show', { default: false })
const emit = defineEmits<{ success: [] }>()

const message = useMessage()
const formRef = ref<FormInst | null>(null)
const submitting = ref(false)
const isEdit = computed(() => Boolean(props.record?.id))

interface FormState {
  dictName: string
  dictType: string
  status: CommonStatus
  remark: string
}

function createDefaultForm(): FormState {
  return { dictName: '', dictType: '', status: 1, remark: '' }
}

const form = reactive<FormState>(createDefaultForm())

const rules: FormRules = {
  dictName: [{ required: true, message: '请输入字典名称', trigger: ['input', 'blur'] }],
  dictType: [
    { required: true, message: '请输入字典类型', trigger: ['input', 'blur'] },
    {
      pattern: REGEX.dictType,
      message: '小写字母开头，2-50 位小写字母、数字或下划线',
      trigger: ['input', 'blur'],
    },
  ],
}

watch(show, (visible) => {
  if (!visible) return
  Object.assign(form, createDefaultForm())
  if (props.record) {
    form.dictName = props.record.dictName
    form.dictType = props.record.dictType
    form.status = props.record.status
    form.remark = props.record.remark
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
    const payload: DictPayload = {
      dictName: form.dictName.trim(),
      dictType: form.dictType.trim(),
      status: form.status,
      remark: form.remark.trim(),
    }
    if (isEdit.value && props.record) {
      await updateDict(props.record.id, payload)
      message.success('字典已保存')
    } else {
      await createDict(payload)
      message.success('字典新增成功')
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
    :title="isEdit ? '编辑字典' : '新增字典'"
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
      <n-form-item label="字典名称" path="dictName">
        <n-input v-model:value="form.dictName" placeholder="如 用户性别" />
      </n-form-item>
      <n-form-item label="字典类型" path="dictType">
        <n-input v-model:value="form.dictType" placeholder="如 user_gender" />
      </n-form-item>
      <n-form-item label="状态" path="status">
        <n-switch
          :value="form.status === 1"
          @update:value="(value: boolean) => (form.status = value ? 1 : 0)"
        />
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
