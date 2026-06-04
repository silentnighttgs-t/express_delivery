<template>
  <div class="profile-page">
    <div class="page-header">
      <h2>个人中心</h2>
    </div>

    <el-card class="profile-card">
      <div class="profile-header">
        <div class="avatar-wrapper">
          <el-icon class="avatar-icon"><User /></el-icon>
        </div>
        <div class="profile-info">
          <h3>{{ userStore.user?.realName }}</h3>
          <p class="role-tag">{{ userStore.roleName }}</p>
        </div>
      </div>

      <el-divider />

      <el-form :model="form" label-width="100px">
        <el-form-item label="用户名">
          <el-input :value="userStore.user?.username" disabled />
        </el-form-item>

        <el-form-item label="联系电话">
          <el-input v-model="form.phone" placeholder="请输入联系电话" />
        </el-form-item>

        <el-form-item label="所属楼栋">
          <DormitorySelector v-model="form.buildingId" placeholder="选择楼栋" />
        </el-form-item>

        <el-form-item class="form-actions">
          <el-button type="primary" :loading="saving" @click="handleSave">保存修改</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="stats-card" style="margin-top: 24px;">
      <h3 class="stats-title">我的寄取件统计</h3>
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-icon blue">
            <el-icon><Box /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.receivedCount }}</div>
            <div class="stat-label">已签收</div>
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-icon green">
            <el-icon><ArrowRight /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.sentCount }}</div>
            <div class="stat-label">已寄出</div>
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-icon yellow">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.pendingCount }}</div>
            <div class="stat-label">待取件</div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useUserStore } from '@/stores/user'
import { request } from '@/utils/request'
import DormitorySelector from '@/components/DormitorySelector.vue'
import { User, Box, ArrowRight, Clock } from '@element-plus/icons-vue'
import { message } from '@/utils/message'

const userStore = useUserStore()
const saving = ref(false)

const form = reactive({
  phone: userStore.user?.phone || '',
  buildingId: userStore.user?.buildingId || null
})

const stats = reactive({
  receivedCount: 0,
  sentCount: 0,
  pendingCount: 0
})

async function loadStats() {
  try {
    const userId = userStore.user?.id
    const response = await request.get('/admin/user/stats',{id: userId})
    if (response.code === 200) {
      Object.assign(stats, response.data)
    }
  } catch (error) {
    console.error('获取统计数据失败')
  }
}

async function handleSave() {
  saving.value = true
  try {
    const userId = userStore.user?.id
    if (!userId) {
      message.error('用户ID不能为空')
      saving.value = false
      return
    }

    const response = await request.put(`/admin/user/${userId}`, form)
    if (response.code === 200) {
      message.success('修改成功')
      if (userStore.user) {
        userStore.user.phone = form.phone
        userStore.user.buildingId = form.buildingId
      }
    } else {
      message.error(response.message)
    }
  } catch (error) {
    message.error('修改失败')
  } finally {
    saving.value = false
  }
}

loadStats()
</script>

<style scoped>
.profile-page {
  max-width: 600px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.profile-card {
  padding: 24px;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.avatar-wrapper {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-icon {
  font-size: 40px;
  color: #fff;
}

.profile-info {
  flex: 1;
}

.profile-info h3 {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 8px 0;
}

.role-tag {
  display: inline-block;
  padding: 4px 12px;
  background-color: #dbeafe;
  color: #2563eb;
  border-radius: 20px;
  font-size: 12px;
  margin: 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
}

.stats-card {
  padding: 24px;
}

.stats-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 20px 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background-color: #f9fafb;
  border-radius: 12px;
}

.stat-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.stat-icon.blue {
  background-color: #3b82f6;
}

.stat-icon.green {
  background-color: #22c55e;
}

.stat-icon.yellow {
  background-color: #f59e0b;
}

.stat-content {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
}

.stat-label {
  font-size: 12px;
  color: #6b7280;
}
</style>