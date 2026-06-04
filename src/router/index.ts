import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { auth } from '@/utils/auth'
import { UserRole } from '@/types/user'
import { message } from '@/utils/message'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/common/Login.vue')
  },
  {
    path: '/student',
    name: 'Student',
    component: () => import('@/layout/StudentLayout.vue'),
    meta: { role: UserRole.STUDENT },//meta：路由元信息，存自定义数据（这里存需要的角色）
    children: [
      {
        path: 'express',
        name: 'StudentExpress',
        component: () => import('@/views/student/MyExpress.vue')
      },
      {
        path: 'send',
        name: 'StudentSend',
        component: () => import('@/views/student/SendExpress.vue')
      },
      {
        path: 'progress',
        name: 'StudentProgress',
        component: () => import('@/views/student/DeliveryProgress.vue')
      },
      {
        path: 'profile',
        name: 'StudentProfile',
        component: () => import('@/views/student/Profile.vue')
      }
    ]
  },
  {
    path: '/delivery',
    name: 'Delivery',
    component: () => import('@/layout/DeliveryLayout.vue'),
    meta: { role: UserRole.DELIVERY_STAFF },
    children: [
      {
        path: 'tasks',
        name: 'DeliveryTasks',
        component: () => import('@/views/delivery/TaskList.vue')
      },
      {
        path: 'list',
        name: 'DeliveryList',
        component: () => import('@/views/delivery/MyDeliveries.vue')
      },
      {
        path: 'stats',
        name: 'DeliveryStats',
        component: () => import('@/views/delivery/DeliveryStats.vue')
      }
    ]
  },
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('@/layout/StationAdminLayout.vue'),
    meta: { role: UserRole.ADMIN },
    redirect: '/admin/dashboard',  // 添加这一行
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/DataDashboard.vue')
      },
      {
        path: 'storage',
        name: 'AdminStorage',
        component: () => import('@/views/admin/ExpressStorage.vue')
      },
      {
        path: 'building',
        name: 'AdminBuilding',
        component: () => import('@/views/admin/BuildingManagement.vue')
      },
      {
        path: 'users',
        name: 'AdminUsers',
        component: () => import('@/views/admin/UserManagement.vue')
      },
      {
        path: 'exception',
        name: 'AdminException',
        component: () => import('@/views/admin/ExceptionHandle.vue')
      }
    ]
  },
//   {
//   path: '/admin/dashboard',
//   name: 'AdminDashboard',
//   component: () => import('@/views/admin/DataDashboard.vue'),
//   meta: { role: UserRole.ADMIN }
// },
  {// 访问首页 → 跳登录
    path: '/',
    redirect: '/login'
  },
  {// 输错任意网址 → 跳登录
    path: '/:pathMatch(.*)*',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to: { path: string; meta: { role?: UserRole } }, from: any, next: (path?: string) => void) => {
  if (to.path === '/login') {
    next()
    return
  }

  if (!auth.hasToken()) {
    next('/login')
    return
  }

  const requiredRole = to.meta.role as UserRole
  if (requiredRole && !auth.requiresRole([requiredRole])) {
    message.error('权限不足')
    next('/login')
    return
  }

  next()
})

export default router
export { router }