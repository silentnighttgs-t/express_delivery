<template>
  <div class="my-deliveries-page">
    <div class="page-header">
      <h2>我的配送单</h2>
      <el-select
        v-model="filterStatus"
        placeholder="全部状态"
        class="status-filter"
      >
        <el-option label="全部" value="" />
        <el-option label="派送中" :value="ExpressStatus.DELIVERING" />
        <el-option label="已送达" :value="ExpressStatus.DELIVERED" />
      </el-select>
    </div>

    <div v-if="loading" class="loading-container">
      <el-spinner size="large" />
    </div>

    <div v-else-if="deliveries.length === 0" class="empty-container">
      <el-icon class="empty-icon"><List /></el-icon>
      <p>暂无配送记录</p>
    </div>

    <div v-else class="delivery-list">
      <el-card
        v-for="delivery in deliveries"
        :key="delivery.id"
        class="delivery-card"
      >
        <div class="card-header">
          <span class="express-no">{{ delivery.expressNo }}</span>
          <ExpressStatusTag :status="delivery.status" />
        </div>
        
        <div class="card-body">
          <div class="info-row">
            <span class="label">收件人</span>
            <span class="value">{{ delivery.recipientName }}</span>
          </div>
          <div class="info-row">
            <span class="label">目标楼栋</span>
            <span class="value">{{ delivery.buildingName }}</span>
          </div>
          <div class="info-row">
            <span class="label">物品信息</span>
            <span class="value">{{ delivery.itemInfo }}</span>
          </div>
          <div class="info-row">
            <span class="label">接单时间</span>
            <span class="value">{{ delivery.acceptTime }}</span>
          </div>
        </div>

        <div class="card-footer">
          <el-button
            v-if="delivery.status === ExpressStatus.DELIVERING"
            type="success"
            size="small"
            @click="handleDeliver(delivery.id)"
          >
            确认送达
          </el-button>
        </div>
      </el-card>
    </div>

    <el-pagination
      v-if="total > 0"
      class="pagination"
      :current-page="currentPage"
      :page-size="pageSize"
      :total="total"
      @current-change="handlePageChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useUserStore } from '@/stores/user'
import { request } from '@/utils/request'
import { ExpressStatus } from '@/types/express'
import ExpressStatusTag from '@/components/ExpressStatusTag.vue'
import { List } from '@element-plus/icons-vue'
import { message } from '@/utils/message'
import { DeliveryRecordVO } from '@/types/delivery'

interface DeliveryItem extends DeliveryRecordVO {
  itemInfo: string
  status: ExpressStatus
}

const userStore = useUserStore()

const loading = ref(true)
const filterStatus = ref<ExpressStatus | ''>('')
const deliveries = ref<DeliveryItem[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

async function loadDeliveries(page: number = 1) {
  loading.value = true
  try {
    const params: Record<string, any> = {
      staffId: userStore.user?.id,
      page,
      size: pageSize.value
    }
    if (filterStatus.value) {
      params.status = filterStatus.value
    }
    const response = await request.get('/delivery/list', params)
    if (response.code === 200) {
      deliveries.value = response.data.list || []
      total.value = response.data.total || 0
      currentPage.value = page
    }
  } catch (error) {
    message.error('获取配送记录失败')
  } finally {
    loading.value = false
  }
}

async function handleDeliver(id: number) {
  try {
    const response = await request.put(`/delivery/complete?expressId=${id}`)
    if (response.code === 200) {
      message.success('送达成功')
      loadDeliveries(currentPage.value)
    } else {
      message.error(response.message)
    }
  } catch (error) {
    message.error('操作失败')
  }
}

function handlePageChange(page: number) {
  loadDeliveries(page)
}

watch(filterStatus, () => {
  loadDeliveries(1)
})

onMounted(() => {
  loadDeliveries()
})
</script>

<style scoped>
.my-deliveries-page {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.status-filter {
  width: 150px;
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

.delivery-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 20px;
}

.delivery-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f3f4f6;
}

.express-no {
  font-family: monospace;
  font-weight: 600;
  color: #1f2937;
}

.card-body {
  padding: 4px 0;
}

.info-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.label {
  font-size: 13px;
  color: #6b7280;
}

.value {
  font-size: 13px;
  color: #1f2937;
  font-weight: 500;
}

.card-footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f3f4f6;
  display: flex;
  justify-content: flex-end;
}

.pagination {
  margin-top: 24px;
  text-align: center;
}
</style>