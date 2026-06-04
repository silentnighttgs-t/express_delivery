<template>
  <div class="delivery-stats-page">
    <div class="page-header">
      <h2>配送统计</h2>
    </div>

    <div class="stats-cards">
      <InventoryCard :count="stats.todayTotal" label="今日派送总量" theme="blue" />
      <InventoryCard :count="stats.todayCompleted" label="今日已完成" theme="green" />
      <InventoryCard :count="stats.todayPending" label="今日待派送" theme="yellow" />
      <div class="rate-card">
        <div class="rate-header">
          <span class="rate-label">完成率</span>
          <span class="rate-value">{{ stats.completionRate }}%</span>
        </div>
        <el-progress :percentage="stats.completionRate" :show-text="false" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { request } from '@/utils/request'
import InventoryCard from '@/components/InventoryCard.vue'
import type { DeliveryStatsVO } from '@/types/delivery'
import { message } from '@/utils/message'

const userStore = useUserStore()
const chartRef = ref<HTMLCanvasElement | null>(null)
let chartInstance: any = null

const stats = reactive<DeliveryStatsVO>({
  todayTotal: 0,
  todayCompleted: 0,
  todayPending: 0,
  completionRate: 0,
  weeklyData: []
})

async function loadStats() {
  try {
    const response = await request.get('/delivery/stats', { staffId: userStore.user?.id })
    if (response.code === 200) {
      Object.assign(stats, response.data)
      renderChart()
    }
  } catch (error) {
    message.error('获取统计数据失败')
  }
}

function renderChart() {
  if (!chartRef.value) return
  
  const ctx = chartRef.value.getContext('2d')
  if (!ctx) return

  if (chartInstance) {
    chartInstance.destroy()
  }

  const labels = stats.weeklyData.map(item => item.day)
  const data = stats.weeklyData.map(item => item.count)

  const Chart = (window as any).Chart
  chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: '派送数量',
        data,
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderRadius: 8,
        barThickness: 40
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: '#f3f4f6'
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      }
    }
  })
}

onMounted(() => {
  loadStats()
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
  }
})
</script>

<style scoped>
.delivery-stats-page {
  max-width: 1200px;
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

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.rate-card {
  background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
  border-radius: 12px;
  padding: 16px;
}

.rate-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.rate-label {
  font-size: 14px;
  color: #6b7280;
}

.rate-value {
  font-size: 28px;
  font-weight: 700;
  color: #15803d;
}
</style>