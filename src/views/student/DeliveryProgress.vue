<template>
  <div class="delivery-progress-page">
    <div class="page-header">
      <h2>派送进度</h2>
    </div>

    <div v-if="loading" class="loading-container">
      <el-spinner size="large" />
    </div>

    <div v-else-if="deliveringExpress.length === 0" class="empty-container">
      <el-icon class="empty-icon"><Document /></el-icon>
      <p>暂无正在派送的快件</p>
    </div>

    <div v-else class="progress-list">
      <el-card
        v-for="express in deliveringExpress"
        :key="express.id"
        class="progress-card"
      >
        <div class="card-header">
          <div class="express-info">
            <span class="express-no">{{ express.expressNo }}</span>
            <span class="building-name">{{ express.buildingName }}</span>
          </div>
          <div class="staff-info">
            <el-icon><User /></el-icon>
            <span>{{ express.staffName }}</span>
          </div>
        </div>
        <ExpressTimeline :express="express" />
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useExpressStore } from '@/stores/express'
import { ExpressStatus, type ExpressVO } from '@/types/express'
import ExpressTimeline from '@/components/ExpressTimeline.vue'
import { Document, User } from '@element-plus/icons-vue'
import { message } from '@/utils/message'

const expressStore = useExpressStore()
const loading = ref(true)
const deliveringExpress = ref<ExpressVO[]>([])

async function loadDeliveringExpress() {
  loading.value = true
  try {
    await expressStore.setFilter(ExpressStatus.DELIVERING, null)
    const response = await expressStore.getExpressList(1, 50)
    if (response.code === 200) {
      deliveringExpress.value = expressStore.expressList
    }
  } catch (error) {
    message.error('获取派送进度失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDeliveringExpress()
})
</script>

<style scoped>
.delivery-progress-page {
  max-width: 800px;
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

.loading-container {
  display: flex;
  justify-content: center;
  padding: 60px;
}

.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px;
  color: #9ca3af;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.progress-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.progress-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f3f4f6;
}

.express-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.express-no {
  font-family: monospace;
  font-weight: 600;
  color: #1f2937;
}

.building-name {
  font-size: 13px;
  color: #6b7280;
}

.staff-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background-color: #dbeafe;
  border-radius: 20px;
  font-size: 14px;
  color: #2563eb;
}
</style>