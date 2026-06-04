import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserVO, LoginRequest, RegisterRequest } from '@/types/user'
import { request } from '@/utils/request'
import { storage } from '@/utils/storage'
import { UserRole } from '@/types/user'

export const useUserStore = defineStore('user', () => {
  const user = ref<UserVO | null>(null)
  const token = ref<string | null>(null)
  const isLoggedIn = computed(() => !!token.value)

  const roleName = computed(() => {
    switch (user.value?.role) {
      case UserRole.STUDENT:
        return '学生'
      case UserRole.DELIVERY_STAFF:
        return '配送员'
      case UserRole.ADMIN:
        return '管理员'
      default:
        return ''
    }
  })

  function setUser(data: UserVO) {
    user.value = data
    storage.setUser(data)
  }

  function setToken(t: string) {
    token.value = t
    storage.setToken(t)
  }

  async function login(loginData: LoginRequest) {
    const response = await request.post('/auth/login', loginData)
    if (response.code === 200) {
      setToken(response.data.token)
      setUser(response.data.user)
    }
    return response
  }

  async function register(registerData: RegisterRequest) {
    const response = await request.post('/auth/register', registerData)
    return response
  }

  function logout() {
    user.value = null
    token.value = null
    storage.clearAll()
  }

  function initFromStorage() {
    token.value = storage.getToken()
    user.value = storage.getUser<UserVO>()
  }

  return {
    user,
    token,
    isLoggedIn,
    roleName,
    setUser,
    setToken,
    login,
    register,
    logout,
    initFromStorage
  }
})