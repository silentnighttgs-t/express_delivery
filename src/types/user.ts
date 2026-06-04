export enum UserRole {
  STUDENT = 'STUDENT',
  DELIVERY_STAFF = 'DELIVERY_STAFF',
  ADMIN = 'ADMIN'
}

export interface CampusUser {
  id: number
  username: string
  password?: string
  role: UserRole
  buildingId: number | null
  realName: string
  phone: string
  status: number
  createdAt: string
  updatedAt: string
}

export interface UserVO {
  id: number
  username: string
  role: UserRole
  roleName: string
  buildingId: number | null
  buildingName: string | null
  realName: string
  phone: string
  status: number
}

export interface LoginRequest {
  username: string
  password: string
  role: UserRole
}

export interface RegisterRequest {
  username: string
  password: string
  role: UserRole
  confirmPassword: string
  buildingId: number | null
  realName: string
  phone: string
}