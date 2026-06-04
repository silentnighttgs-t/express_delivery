import { UserRole } from '@/types/user'
import { storage } from './storage'

export const auth = {
  hasToken(): boolean {
    return !!storage.getToken()
  },

  getUserRole(): UserRole | null {
    const user = storage.getUser<{ role: UserRole }>()
    return user?.role || null
  },

  isStudent(): boolean {
    return this.getUserRole() === UserRole.STUDENT
  },

  isDeliveryStaff(): boolean {
    return this.getUserRole() === UserRole.DELIVERY_STAFF
  },

  isAdmin(): boolean {
    return this.getUserRole() === UserRole.ADMIN
  },

  requiresRole(roles: UserRole[]): boolean {
    const userRole = this.getUserRole()
    return roles.includes(userRole!)
  },

  logout(): void {
    storage.clearAll()
  }
}