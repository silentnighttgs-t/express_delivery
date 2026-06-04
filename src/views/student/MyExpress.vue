<template>
  <div class="my-express-page">
    <div class="page-header">
      <h2>我的快件</h2>
      <div class="filter-bar">
        <el-select
          v-model="filterStatus"
          placeholder="全部状态"
          class="status-filter"
        >
          <el-option label="全部" value="" />
          <el-option label="待派送" :value="ExpressStatus.PENDING" />
          <el-option label="派送中" :value="ExpressStatus.DELIVERING" />
          <el-option label="已签收" :value="ExpressStatus.DELIVERED" />
          <el-option label="滞留" :value="ExpressStatus.STUCK" />
        </el-select>
        <DormitorySelector v-model="filterBuildingId" placeholder="选择楼栋" :clearable="true" />
      </div>
    </div>

    <div v-if="loading" class="loading-container">
      <el-spinner size="large" />
    </div>

    <div v-else-if="expressList.length === 0" class="empty-container">
      <el-icon class="empty-icon"><Box /></el-icon>
      <p>暂无快件记录</p>
    </div>

    <div v-else class="express-list">
      <ExpressCard
        v-for="express in expressList"
        :key="express.id"
        :express="express"
      >
        <template #footer>
          <el-button
            v-if="express.status === ExpressStatus.PENDING || express.status === ExpressStatus.DELIVERING"
            type="primary"
            size="small"
            @click="handleSign(express.id)"
          >
            确认签收
          </el-button>
          <el-button
            v-if="express.status === ExpressStatus.STUCK"
            type="warning"
            size="small"
            @click="handleRemind(express.id)"
          >
            催件
          </el-button>
        </template>
      </ExpressCard>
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
import { useExpressStore } from '@/stores/express'
import { ExpressStatus, type ExpressVO } from '@/types/express'
import ExpressCard from '@/components/ExpressCard.vue'
import DormitorySelector from '@/components/DormitorySelector.vue'
import { Box } from '@element-plus/icons-vue'
import { message } from '@/utils/message'

const expressStore = useExpressStore()

const loading = ref(true)
const filterStatus = ref<ExpressStatus | ''>('')
const filterBuildingId = ref<number | null>(null)

const expressList = ref<ExpressVO[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

async function loadExpressList(page: number = 1) {
  loading.value = true
  try {
    await expressStore.setFilter(filterStatus.value, filterBuildingId.value)
    const response = await expressStore.getExpressList(page, pageSize.value)
    if (response.code === 200) {
      expressList.value = expressStore.expressList
      total.value = expressStore.total
      currentPage.value = expressStore.currentPage
    }
  } catch (error) {
    message.error('获取快件列表失败')
  } finally {
    loading.value = false
  }
}

async function handleSign(id: number) {
  try {
    const response = await expressStore.signExpress(id)
    if (response.code === 200) {
      message.success('签收成功')
      loadExpressList(currentPage.value)
    } else {
      message.error(response.message)
    }
  } catch (error) {
    message.error('签收失败')
  }
}

async function handleRemind(id: number) {
  message.info('催件请求已发送，驿站将尽快处理')
}

function handlePageChange(page: number) {
  loadExpressList(page)
}

watch([filterStatus, filterBuildingId], () => {
  loadExpressList(1)
})

onMounted(() => {
  loadExpressList()
})
</script>

<style scoped>
.my-express-page {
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

.filter-bar {
  display: flex;
  gap: 12px;
}

.status-filter {
  width: 200px;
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

.express-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 20px;
}

.pagination {
  margin-top: 24px;
  text-align: center;
}
</style>