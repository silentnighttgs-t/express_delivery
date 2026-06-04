<template>
  <div class="admin-layout">
    <header class="layout-header">
      <div class="header-left">
        <el-icon class="logo-icon"><OfficeBuilding /></el-icon>
        <span class="logo-text">驿站管理</span>
      </div>
      <div class="header-right">
        <el-dropdown trigger="click">
          <span class="user-info">
            <el-icon class="user-icon"><User /></el-icon>
            <span>{{ userStore.user?.realName }}</span>
            <el-icon class="arrow-icon"><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-item @click="handleNavigate('/admin/dashboard')">数据看板</el-dropdown-item>
            <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
          </template>
        </el-dropdown>
      </div>
    </header>

    <div class="layout-body">
      <aside class="layout-sidebar">
        <el-menu
          :default-active="activeMenu"
          class="sidebar-menu"
          mode="vertical"
          @select="handleMenuSelect"
        >
          <el-menu-item index="/admin/dashboard">
            <el-icon><DataBoard /></el-icon>
            <span>数据看板</span>
          </el-menu-item>
          <el-menu-item index="/admin/storage">
            <el-icon><House /></el-icon>
            <span>快件入库</span>
          </el-menu-item>
          <el-menu-item index="/admin/building">
            <el-icon><OfficeBuilding /></el-icon>
            <span>楼栋管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/users">
            <el-icon><UserFilled /></el-icon>
            <span>人员管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/exception">
            <el-icon><Warning /></el-icon>
            <span>异常处理</span>
          </el-menu-item>
        </el-menu>
      </aside>

      <main class="layout-main">
        <!-- <slot></slot> -->
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { OfficeBuilding, User, ArrowDown, DataBoard, House, UserFilled, Warning } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)

function handleNavigate(path: string) {
  router.push(path)
}

function handleMenuSelect(index: string) {
  router.push(index)
}

function handleLogout() {
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.admin-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f3f4f6;
}

.layout-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 60px;
  background-color: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-icon {
  font-size: 24px;
  color: #9333ea;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  cursor: pointer;
  border-radius: 20px;
  transition: background-color 0.2s;
}

.user-info:hover {
  background-color: #f3f4f6;
}

.user-icon {
  font-size: 18px;
  color: #6b7280;
}

.arrow-icon {
  font-size: 14px;
  color: #6b7280;
}

/* 新增 */
.layout-body {
  display: flex;
  flex-direction: row;
  flex: 1;
  overflow: hidden;
}

.layout-sidebar {
  width: 200px;
  background-color: #4c1d95;
  flex-shrink: 0;
}

.sidebar-menu {
  border-right: none;
  height: 100%; /* 改成 100% */
}

.sidebar-menu :deep(.el-menu-item) {
  color: #e9d5ff;
  height: 48px;
  line-height: 48px;
  margin: 4px 8px;
  border-radius: 8px;
}

.sidebar-menu :deep(.el-menu-item:hover) {
  background-color: rgba(255, 255, 255, 0.1);
}

.sidebar-menu :deep(.el-menu-item.is-active) {
  background-color: #9333ea;
  color: #fff;
}

.layout-main {
  flex: 1;
  padding: 24px;
  overflow: auto;
}
</style>