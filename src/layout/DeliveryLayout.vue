<template>
  <div class="delivery-layout">
    <header class="layout-header">
      <div class="header-left">
        <el-icon class="logo-icon"><Van /></el-icon>
        <span class="logo-text">配送中心</span>
      </div>
      <div class="header-right">
        <el-dropdown trigger="click">
          <span class="user-info">
            <el-icon class="user-icon"><User /></el-icon>
            <span>{{ userStore.user?.realName }}</span>
            <el-icon class="arrow-icon"><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="handleNavigate('/delivery/stats')">配送统计</el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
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
          <el-menu-item index="/delivery/tasks">
            <el-icon><Document /></el-icon>
            <span>待派送任务</span>
          </el-menu-item>
          <el-menu-item index="/delivery/list">
            <el-icon><List /></el-icon>
            <span>我的配送单</span>
          </el-menu-item>
          <el-menu-item index="/delivery/stats">
            <el-icon><TrendCharts /></el-icon>
            <span>配送统计</span>
          </el-menu-item>
        </el-menu>
      </aside>

      <main class="layout-main">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { Van, User, ArrowDown, Document, List, TrendCharts } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)

function handleLogout() {
  userStore.logout()
  router.push('/login')
}

function handleNavigate(path: string) {
  router.push(path)
}

function handleMenuSelect(index: string) {
  router.push(index)
}
</script>

<style scoped>
.delivery-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f3f4f6;
}

.layout-body {
  display: flex;
  flex: 1;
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
  color: #22c55e;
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

.layout-sidebar {
  width: 200px;
  background-color: #166534;
  flex-shrink: 0;
}

.sidebar-menu {
  border-right: none;
  height: 100%;
}

.sidebar-menu :deep(.el-menu-item) {
  color: #1f2937;
  height: 48px;
  line-height: 48px;
  margin: 4px 8px;
  border-radius: 8px;
}

.sidebar-menu :deep(.el-menu-item:hover) {
  background-color: rgba(255, 255, 255, 0.1);
}

.sidebar-menu :deep(.el-menu-item.is-active) {
  background-color: #22c55e;
  color: #fff;
}

.layout-main {
  flex: 1;
  padding: 24px;
  overflow: auto;
}
</style>