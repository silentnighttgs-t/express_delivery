<template>

    <div class="dashboard-page">
      <div class="page-header">
        <h2>数据看板</h2>
      </div>

      <div class="overview-cards">
        <InventoryCard :count="overview.total" label="快件总量" theme="blue">
          <template #icon>
            <el-icon :size="32"><Box /></el-icon>
          </template>
        </InventoryCard>
        <InventoryCard :count="overview.pending" label="待派送" theme="yellow">
          <template #icon>
            <el-icon :size="32"><Clock /></el-icon>
          </template>
        </InventoryCard>
        <InventoryCard :count="overview.delivering" label="派送中" theme="green">
          <template #icon>
            <el-icon :size="32"><Van /></el-icon>
          </template>
        </InventoryCard>
        <InventoryCard :count="overview.delivered" label="已签收" theme="blue">
          <template #icon>
            <el-icon :size="32"><CircleCheck /></el-icon>
          </template>
        </InventoryCard>
        <InventoryCard :count="overview.stuck" label="滞留件" theme="red">
          <template #icon>
            <el-icon :size="32"><WarnTriangleFilled /></el-icon>
          </template>
        </InventoryCard>
        <InventoryCard :count="overview.deliveryStaff" label="配送员数量" theme="blue">
          <template #icon>
            <el-icon :size="32"><User /></el-icon>
          </template>
        </InventoryCard>
      </div>

      <div class="chart-row">
        <el-card class="chart-card">
          <h3 class="chart-title">各楼栋快件统计</h3>
          <div class="chart-container">
            <canvas ref="buildingChartRef"></canvas>
          </div>
        </el-card>
        <el-card class="chart-card">
          <h3 class="chart-title">今日派送趋势</h3>
          <div class="chart-container">
            <canvas ref="trendChartRef"></canvas>
          </div>
        </el-card>
      </div>

      <el-card class="table-card">
        <h3 class="table-title">滞留快件预警</h3>
        <el-table :data="stuckExpress" border>
          <el-table-column prop="expressNo" label="快件编号" />
          <el-table-column prop="recipientName" label="收件人" />
          <el-table-column prop="buildingName" label="目标楼栋" />
          <el-table-column prop="storageTime" label="入库时间" />
          <el-table-column prop="daysStuck" label="滞留天数" />
          <el-table-column label="操作">
            <template #default="scope">
              <el-button size="small" @click="handleProcess(scope.row.id)">处理</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { request } from '@/utils/request'
import InventoryCard from '@/components/InventoryCard.vue'
import { Box, Clock, Van, CircleCheck, WarnTriangleFilled, User } from '@element-plus/icons-vue'
import { message } from '@/utils/message'
const buildingChartRef = ref<HTMLCanvasElement | null>(null)
const trendChartRef = ref<HTMLCanvasElement | null>(null)
let buildingChart: any = null
let trendChart: any = null

const overview = reactive({
  total: 0,
  pending: 0,
  delivering: 0,
  delivered: 0,
  stuck: 0,
  deliveryStaff: 0
})

const trendSummary = reactive({
  todayTotal: 0,
  todayCompleted: 0,
  todayPending: 0,
  completionRate: 0
})

const buildingStats = ref<any[]>([])
const trendData = ref<any[]>([])
const stuckExpress = ref<any[]>([])

async function loadData() {
  try {
    const [overviewRes, buildingRes, trendRes, stuckRes] = await Promise.all([
      request.get('/admin/overview'),
      request.get('/building/stats'),
      request.get('/admin/trend'),
      request.get('/admin/exception/stuck')
    ])

    if (overviewRes.code === 200) {
      const data = overviewRes.data
      overview.total = data.totalExpress || 0
      overview.pending = data.pendingExpress || 0
      overview.delivering = data.deliveringExpress || 0
      overview.delivered = data.deliveredExpress || 0
      overview.stuck = data.stuckExpress || 0
      overview.deliveryStaff = data.staffCount || 0
    }

    if (buildingRes.code === 200) {
      buildingStats.value = buildingRes.data
      renderBuildingChart()
    }

    if (trendRes.code === 200) {
      Object.assign(trendSummary, trendRes.data)
      renderTrendChart()
    }

    if (stuckRes.code === 200) {
      stuckExpress.value = stuckRes.data.map((item: any) => ({
        ...item,
        daysStuck: calculateDaysStuck(item.storageTime || item.storage_time),
        storageTime: formatDateTime(item.storageTime || item.storage_time)
      }))
    }
  } catch (error) {
    message.error('获取数据失败')
  }
}

function renderBuildingChart() {
  if (!buildingChartRef.value) return
  
  const ctx = buildingChartRef.value.getContext('2d')
  if (!ctx) return

  if (buildingChart) buildingChart.destroy()

  const labels = buildingStats.value.map(item => item.buildingName)
  const data = buildingStats.value.map(item => item.totalCount)

  const Chart = (window as any).Chart
  buildingChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: [
          '#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#9333ea', '#06b6d4', '#ec4899'
        ],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right'
        }
      }
    }
  })
}

function renderTrendChart() {
  if (!trendChartRef.value) return
  
  const ctx = trendChartRef.value.getContext('2d')
  if (!ctx) return

  if (trendChart) trendChart.destroy()

  const labels = ['今日已完成', '今日待派送']
  const data = [trendSummary.todayCompleted, trendSummary.todayPending]

  const Chart = (window as any).Chart
  trendChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: [
          '#22c55e',
          '#f59e0b'
        ],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right'
        },
        tooltip: {
          callbacks: {
            afterLabel: () => {
              return `完成率: ${trendSummary.completionRate.toFixed(1)}%`
            }
          }
        }
      }
    }
  })
}

function handleProcess(id: number) {
  message.info(`处理滞留快件: ${id}`)
}

function calculateDaysStuck(storageTime: string): number {
  if (!storageTime) return 0
  const storedDate = new Date(storageTime)
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - storedDate.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

function formatDateTime(dateTime: string): string {
  if (!dateTime) return ''
  const date = new Date(dateTime)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  loadData()
})

onUnmounted(() => {
  if (buildingChart) buildingChart.destroy()
  if (trendChart) trendChart.destroy()
})
</script>

<style scoped>
.dashboard-page {
  max-width: 1400px;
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

.overview-cards {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.chart-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 24px;
}

.chart-card {
  padding: 24px;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 20px 0;
}

.chart-container {
  height: 250px;
}

.table-card {
  padding: 24px;
}

.table-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 16px 0;
}
</style>