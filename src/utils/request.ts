import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { storage } from './storage'

const baseURL = process.env.VUE_APP_API_BASE_URL || '/api'

const service: AxiosInstance = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json;charset=UTF-8'
  }
})

service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = storage.getToken()
    if (token) {
      config.headers = config.headers ?? {} //空值合并，防止 headers 为 undefined 直接赋值报错
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

service.interceptors.response.use(
  //HTTP 请求成功（状态码 2xx）
  (response: AxiosResponse) => {
    const data = response.data
    if (data.code === 401) {
      storage.clearToken()
      handleLogout()
      return Promise.reject(new Error('登录已过期，请重新登录'))
    }
    return data
  },
  (error) => {
    if (error.response?.status === 401) {
      storage.clearToken()
      handleLogout()
    }
    return Promise.reject(error)
  }
)

async function handleLogout() {
  const { router } = await import('@/router')
  router.push('/login')
}

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export const request = {
  get<T = any>(url: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
    return service.get(url, { params })
  },

  post<T = any>(url: string, data?: Record<string, any>): Promise<ApiResponse<T>> {
    return service.post(url, data)
  },

  put<T = any>(url: string, data?: Record<string, any>): Promise<ApiResponse<T>> {
    return service.put(url, data)
  },

  delete<T = any>(url: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
    return service.delete(url, { params })
  }
}