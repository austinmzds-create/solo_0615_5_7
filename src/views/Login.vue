<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { User, Lock, Promotion } from '@element-plus/icons-vue'
import { mockUsers, type MockUser } from '../mock/ticketData'

const router = useRouter()

const REMEMBERED_USERNAME_KEY = 'ticket_remembered_username'
const TOKEN_KEY = 'token'
const CURRENT_USER_KEY = 'ticket_current_user'

const loginFormRef = ref<FormInstance>()
const loading = ref(false)
const rememberMe = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const loginRules: FormRules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

onMounted(() => {
  const rememberedUsername = localStorage.getItem(REMEMBERED_USERNAME_KEY)
  if (rememberedUsername) {
    loginForm.username = rememberedUsername
    rememberMe.value = true
  }
})

const handleRememberMeChange = (val: boolean) => {
  if (!val) {
    localStorage.removeItem(REMEMBERED_USERNAME_KEY)
  }
}

const handleLogin = async () => {
  if (!loginFormRef.value) return

  await loginFormRef.value.validate((valid) => {
    if (!valid) return

    loading.value = true
    setTimeout(() => {
      const user = mockUsers.find(
        (u: MockUser) => u.username === loginForm.username && u.password === loginForm.password
      )
      if (user) {
        if (rememberMe.value) {
          localStorage.setItem(REMEMBERED_USERNAME_KEY, loginForm.username)
        } else {
          localStorage.removeItem(REMEMBERED_USERNAME_KEY)
        }
        localStorage.setItem(TOKEN_KEY, 'mock-token-' + Date.now())
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
        ElMessage.success(`欢迎回来，${user.name}！`)
        router.replace('/dashboard')
      } else {
        ElMessage.error('账号或密码错误')
      }
      loading.value = false
    }, 500)
  })
}
</script>

<template>
  <div class="login-container">
    <div class="bg-decoration"></div>
    <div class="login-card">
      <div class="logo-wrap">
        <div class="logo-icon">
          <el-icon :size="40"><Promotion /></el-icon>
        </div>
        <div>
          <h1 class="system-title">文旅票务工作台</h1>
          <h2 class="system-subtitle">Cultural Tourism Ticket Workbench</h2>
        </div>
      </div>

      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        size="large"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入账号"
            :prefix-icon="User"
            clearable
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            :prefix-icon="Lock"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-form-item>
          <el-checkbox v-model="rememberMe" @change="handleRememberMeChange">
            记住账号
          </el-checkbox>
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            class="login-btn"
            :loading="loading"
            @click="handleLogin"
          >
            登 录
          </el-button>
        </el-form-item>
      </el-form>

      <el-divider>测试账号</el-divider>

      <div class="test-accounts">
        <el-alert
          v-for="user in mockUsers"
          :key="user.role"
          :title="`${user.roleLabel}：${user.username} / ${user.password}（${user.name}）`"
          type="success"
          effect="light"
          :closable="false"
          show-icon
          class="account-item"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0f766e 0%, #166534 50%, #14532d 100%);
  position: relative;
  overflow: hidden;
}

.bg-decoration {
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(circle at 20% 20%, rgba(34, 197, 94, 0.3) 0%, transparent 40%),
    radial-gradient(circle at 80% 80%, rgba(20, 184, 166, 0.25) 0%, transparent 40%),
    radial-gradient(circle at 50% 100%, rgba(22, 101, 52, 0.4) 0%, transparent 50%);
}

.login-card {
  width: 440px;
  padding: 44px 40px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.3);
  position: relative;
  z-index: 1;
}

.logo-wrap {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 36px;
}

.logo-icon {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, #22c55e, #14b8a6);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 8px 24px rgba(34, 197, 94, 0.35);
}

.system-title {
  margin: 0 0 6px;
  font-size: 26px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: 1px;
}

.system-subtitle {
  margin: 0;
  font-size: 13px;
  font-weight: 400;
  color: #64748b;
  letter-spacing: 0.5px;
}

.login-form {
  margin-bottom: 0;
}

.login-btn {
  width: 100%;
  height: 46px;
  font-size: 16px;
  letter-spacing: 8px;
  background: linear-gradient(135deg, #22c55e, #16a34a);
  border: none;
  border-radius: 10px;
}

.login-btn:hover {
  background: linear-gradient(135deg, #16a34a, #15803d);
}

.test-accounts {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.account-item :deep(.el-alert__content) {
  width: 100%;
}
</style>
