<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage, type FormInst, type FormItemRule, type FormRules } from 'naive-ui'
import AppIcon from '@/components/AppIcon/index.vue'
import PageHeader from '@/components/PageHeader/index.vue'
import { changePasswordApi } from '@/api/modules/auth'
import { REGEX } from '@/constants'
import { usePermissionStore, useTabsStore, useUserStore } from '@/stores'

defineOptions({ name: 'ProfileIndex' })

const router = useRouter()
const message = useMessage()
const userStore = useUserStore()
const tabsStore = useTabsStore()
const permissionStore = usePermissionStore()

const avatarText = computed(() => userStore.nickname.slice(0, 1).toUpperCase() || 'U')
const roleTags = computed(() => {
  const map: Record<string, string> = { admin: '超级管理员', operator: '运营人员', common: '普通用户' }
  return userStore.roles.map((role) => map[role] ?? role)
})
const isAdmin = computed(() => userStore.isAdmin)

/* ------------------------------ 基本资料 ------------------------------ */
const profileFormRef = ref<FormInst | null>(null)
const profileSaving = ref(false)
const profileForm = reactive({
  nickname: '',
  email: '',
  phone: '',
})

const profileRules: FormRules = {
  nickname: [{ required: true, message: '请输入昵称', trigger: ['input', 'blur'] }],
  email: [{ pattern: REGEX.email, message: '邮箱格式不正确', trigger: ['input', 'blur'] }],
  phone: [{ pattern: REGEX.phone, message: '手机号格式不正确', trigger: ['input', 'blur'] }],
}

function syncProfileForm(): void {
  const info = userStore.userInfo
  profileForm.nickname = info?.nickname ?? ''
  profileForm.email = info?.email ?? ''
  profileForm.phone = info?.phone ?? ''
}

watch(() => userStore.userInfo, syncProfileForm, { immediate: true })

async function handleSaveProfile(): Promise<void> {
  try {
    await profileFormRef.value?.validate()
  } catch {
    return
  }
  profileSaving.value = true
  try {
    await userStore.updateProfile({
      nickname: profileForm.nickname.trim(),
      email: profileForm.email.trim(),
      phone: profileForm.phone.trim(),
    })
    message.success('个人资料已更新')
  } catch {
    // 错误提示由请求拦截器统一处理
  } finally {
    profileSaving.value = false
  }
}

/* ------------------------------ 修改密码 ------------------------------ */
const passwordFormRef = ref<FormInst | null>(null)
const passwordSaving = ref(false)
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const validateConfirm: FormItemRule['validator'] = (_rule, value) => {
  if (!value) return true
  return String(value) === passwordForm.newPassword
}

const passwordRules: FormRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: ['input', 'blur'] }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: ['input', 'blur'] },
    { pattern: /^.{6,20}$/, message: '密码长度为 6-20 位', trigger: ['input', 'blur'] },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: ['input', 'blur'] },
    { validator: validateConfirm, message: '两次输入的密码不一致', trigger: ['input', 'blur'] },
  ],
}

async function handleChangePassword(): Promise<void> {
  try {
    await passwordFormRef.value?.validate()
  } catch {
    return
  }
  passwordSaving.value = true
  try {
    await changePasswordApi({ oldPassword: passwordForm.oldPassword, newPassword: passwordForm.newPassword })
    message.success('密码修改成功，请重新登录')
    await userStore.logout()
    tabsStore.reset()
    permissionStore.resetRoutes()
    await router.replace('/login')
  } catch {
    // 错误提示由请求拦截器统一处理
  } finally {
    passwordSaving.value = false
  }
}
</script>

<template>
  <div class="page">
    <PageHeader title="个人中心" description="查看账号信息，维护个人资料与登录密码" />

    <div class="profile-grid">
      <section class="app-card profile-card">
        <div class="profile-card__cover">
          <span class="profile-card__avatar">{{ avatarText }}</span>
        </div>
        <div class="profile-card__body">
          <h3>{{ userStore.nickname }}</h3>
          <p class="profile-card__username">@{{ userStore.userInfo?.username }}</p>
          <div class="profile-card__roles">
            <n-tag v-for="role in roleTags" :key="role" size="small" type="info" round :bordered="false">
              {{ role }}
            </n-tag>
          </div>
          <ul class="profile-info">
            <li>
              <AppIcon name="MailOutline" :size="15" />
              <span>{{ userStore.userInfo?.email || '未填写邮箱' }}</span>
            </li>
            <li>
              <AppIcon name="CallOutline" :size="15" />
              <span>{{ userStore.userInfo?.phone || '未填写手机号' }}</span>
            </li>
            <li>
              <AppIcon name="BusinessOutline" :size="15" />
              <span>{{ userStore.tenantName || userStore.tenantCode || '未知租户' }}（{{ userStore.tenantCode || '-' }}）</span>
            </li>
            <li>
              <AppIcon name="ShieldOutline" :size="15" />
              <span>{{ isAdmin ? '拥有全部菜单与操作权限' : '权限由所属角色决定' }}</span>
            </li>
          </ul>
        </div>
      </section>

      <div class="profile-main">
        <section class="app-card profile-panel">
          <div class="profile-panel__head">
            <h3>基本资料</h3>
            <p>修改后将同步更新到系统各处展示</p>
          </div>
          <n-form
            ref="profileFormRef"
            :model="profileForm"
            :rules="profileRules"
            label-placement="left"
            label-width="84"
            require-mark-placement="right-hanging"
          >
            <n-form-item label="用户名">
              <n-input :value="userStore.userInfo?.username" disabled />
            </n-form-item>
            <n-form-item label="昵称" path="nickname">
              <n-input v-model:value="profileForm.nickname" placeholder="请输入昵称" />
            </n-form-item>
            <n-form-item label="邮箱" path="email">
              <n-input v-model:value="profileForm.email" placeholder="请输入邮箱" />
            </n-form-item>
            <n-form-item label="手机号" path="phone">
              <n-input v-model:value="profileForm.phone" placeholder="请输入手机号" />
            </n-form-item>
            <n-form-item label=" ">
              <n-button type="primary" :loading="profileSaving" @click="handleSaveProfile">保存资料</n-button>
            </n-form-item>
          </n-form>
        </section>

        <section class="app-card profile-panel">
          <div class="profile-panel__head">
            <h3>修改密码</h3>
            <p>修改成功后需要重新登录</p>
          </div>
          <n-form
            ref="passwordFormRef"
            :model="passwordForm"
            :rules="passwordRules"
            label-placement="left"
            label-width="84"
            require-mark-placement="right-hanging"
          >
            <n-form-item label="原密码" path="oldPassword">
              <n-input
                v-model:value="passwordForm.oldPassword"
                type="password"
                show-password-on="click"
                placeholder="请输入原密码"
              />
            </n-form-item>
            <n-form-item label="新密码" path="newPassword">
              <n-input
                v-model:value="passwordForm.newPassword"
                type="password"
                show-password-on="click"
                placeholder="6-20 位新密码"
              />
            </n-form-item>
            <n-form-item label="确认密码" path="confirmPassword">
              <n-input
                v-model:value="passwordForm.confirmPassword"
                type="password"
                show-password-on="click"
                placeholder="请再次输入新密码"
              />
            </n-form-item>
            <n-form-item label=" ">
              <n-button type="primary" :loading="passwordSaving" @click="handleChangePassword">修改密码</n-button>
            </n-form-item>
          </n-form>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.profile-grid {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.profile-card {
  overflow: hidden;

  &__cover {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 110px;
    background: linear-gradient(120deg, #1d4ed8 0%, #2563eb 50%, #0ea5e9 100%);
  }

  &__avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 72px;
    height: 72px;
    margin-bottom: -56px;
    font-size: 28px;
    font-weight: 700;
    color: #fff;
    background: #0f172a;
    border: 4px solid #fff;
    border-radius: 50%;
    box-shadow: 0 6px 16px rgba(15, 23, 42, 0.18);
  }

  &__body {
    padding: 40px 20px 22px;
    text-align: center;

    h3 {
      margin: 8px 0 4px;
      font-size: 18px;
      font-weight: 600;
      color: var(--app-text);
    }
  }

  &__username {
    margin: 0 0 12px;
    font-size: 13px;
    color: var(--app-text-secondary);
  }

  &__roles {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 18px;
  }
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 16px;
  text-align: left;
  border-top: 1px solid var(--app-border);

  li {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--app-text-secondary);
    word-break: break-all;
  }
}

.profile-main {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  align-items: start;
}

.profile-panel {
  padding: 20px;

  &__head {
    margin-bottom: 18px;

    h3 {
      margin: 0 0 4px;
      font-size: 16px;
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

html.dark .profile-card__avatar {
  border-color: var(--app-card-bg);
}

@media (max-width: 1100px) {
  .profile-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 820px) {
  .profile-main {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
