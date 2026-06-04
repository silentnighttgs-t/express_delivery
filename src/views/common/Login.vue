<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-header">
        <el-icon class="login-logo"><Box /></el-icon>
        <h1>校园驿站配送管理系统</h1>
        <p>Campus Express Delivery System</p>
      </div>

      <el-form :model="form" :rules="rules" ref="formRef" class="login-form">
        <el-form-item prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入用户名"
            prefix-icon="User"
            size="large"
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="Lock"
            show-password
            size="large"
          />
        </el-form-item>

        <el-form-item prop="role">

          <el-select 
          v-model="form.role"
            placeholder="请选择角色"
            size="large"
            class="w-full"
          >
            <el-option label="学生" :value="UserRole.STUDENT" />
            <el-option label="配送员" :value="UserRole.DELIVERY_STAFF" />
            <el-option label="管理员" :value="UserRole.ADMIN" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            class="w-full"
            :loading="loading"
            @click="handleLogin"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>

      <div class="login-footer">
        <span>还没有账号？</span>
        <el-button text @click="showRegister = true">立即注册</el-button>
      </div>
    </div>

    <el-dialog title="用户注册" v-model="showRegister" width="400px">
      <el-form :model="registerForm" :rules="registerRules" ref="registerFormRef">
        <el-form-item prop="username">
          <el-input v-model="registerForm.username" placeholder="用户名（学号/工号）" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="registerForm.password" type="password" placeholder="密码" show-password />
        </el-form-item>
        <el-form-item prop="confirmPassword">
          <el-input v-model="registerForm.confirmPassword" type="password" placeholder="确认密码" show-password />
        </el-form-item>
        <el-form-item prop="realName">
          <el-input v-model="registerForm.realName" placeholder="真实姓名" />
        </el-form-item>
        <el-form-item prop="phone">
          <el-input v-model="registerForm.phone" placeholder="联系电话" />
        </el-form-item>
        <el-form-item prop="role">
          <el-select v-model="registerForm.role" placeholder="选择角色">
            <el-option label="学生" :value="UserRole.STUDENT" />
            <el-option label="配送员" :value="UserRole.DELIVERY_STAFF" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="registerForm.role !== UserRole.STUDENT" prop="buildingId">
          <DormitorySelector v-model="registerForm.buildingId" placeholder="选择所属楼栋" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showRegister = false">取消</el-button>
        <el-button type="primary" @click="handleRegister">注册</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { UserRole, type LoginRequest, type RegisterRequest } from '@/types/user'
import { Box } from '@element-plus/icons-vue'
import DormitorySelector from '@/components/DormitorySelector.vue'
import { message } from '@/utils/message'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const showRegister = ref(false)

const formRef = ref()
const form = reactive<LoginRequest>({
  username: '',
  password: '',
  role: UserRole.STUDENT
})

const registerFormRef = ref()
interface RegisterForm extends RegisterRequest {
  confirmPassword: string
}
const registerForm = reactive<RegisterForm>({
  username: '',
  password: '',
  confirmPassword: '',
  role: UserRole.STUDENT,
  buildingId: null,
  realName: '',
  phone: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

const registerRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

async function handleLogin() {
  if (!formRef.value) return
  await formRef.value.validate()
  loading.value = true
  try {
    const response = await userStore.login(form)
    if (response.code === 200) {
      const role = userStore.user?.role
      switch (role) {
        case UserRole.STUDENT:
          router.push('/student/express')
          break
        case UserRole.DELIVERY_STAFF:
          router.push('/delivery/tasks')
          break
        case UserRole.ADMIN:
          console.log('管理员登录成功')
          router.push('/admin/dashboard')
          break
        
      }
    } else {
      message.error(response.message)
    }
  } catch (error) {
    message.error('登录失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

async function handleRegister() {
  if (!registerFormRef.value) return
  await registerFormRef.value.validate()
  try {
    const response = await userStore.register(registerForm)
    if (response.code === 200) {
      message.success('注册成功，请登录')
      showRegister.value = false
    } else {
      message.error(response.message)
    }
  } catch (error) {
    message.error('注册失败，请稍后重试')
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-container {
  width: 400px;
  background-color: #fff;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-logo {
  font-size: 48px;
  color: #3b82f6;
  margin-bottom: 12px;
}

.login-header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 8px 0;
}

.login-header p {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.login-form {
  margin-bottom: 24px;
}

.login-footer {
  text-align: center;
  color: #6b7280;
}

.login-footer span {
  margin-right: 8px;
}
</style>