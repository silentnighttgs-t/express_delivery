const TOKEN_KEY = 'campus_express_token'
const USER_KEY = 'campus_express_user'

//localStorage把数据存在用户的浏览器本地，永久保存
//sessionStorage 是会话级存储，关闭当前浏览器标签页就自动清空

export const storage = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY)
  },

  setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token)
  },

  clearToken(): void {
    localStorage.removeItem(TOKEN_KEY)
  },

  getUser<T>(): T | null {
    const user = localStorage.getItem(USER_KEY)
    return user ? JSON.parse(user) : null
  },

  setUser<T>(user: T): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  },

  clearUser(): void {
    localStorage.removeItem(USER_KEY)
  },

  clearAll(): void {
    this.clearToken()
    this.clearUser()
  }
}